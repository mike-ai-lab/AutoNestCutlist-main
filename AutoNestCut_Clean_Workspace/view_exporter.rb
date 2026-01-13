require 'sketchup.rb'
require 'base64'

module ViewExporter
  
  @dialog = nil
  @views = {}
  @entity = nil
  
  # Helper to safely set rendering options without crashing
  def self.safe_set(options, key, value)
    return unless options
    begin
      # Check if key exists (valid for this SU version)
      if options.keys.include?(key)
        options[key] = value
      end
    rescue => e
      puts "ViewExporter Warning: Could not set '#{key}'. #{e.message}"
    end
  end
  
  def self.add_boundary_dimensions(entities, bounds)
    dims = []
    min = bounds.min
    max = bounds.max
    
    # Use fixed offset distance (half of previous)
    offset_dist = [bounds.width, bounds.height, bounds.depth].max * 0.1
    
    # Width (X)
    pt1 = Geom::Point3d.new(min.x, min.y, min.z)
    pt2 = Geom::Point3d.new(max.x, min.y, min.z)
    offset = Geom::Vector3d.new(0, -offset_dist, 0)
    dim = entities.add_dimension_linear(pt1, pt2, offset) rescue nil
    dim.arrow_type = 0 if dim
    dims << dim
    
    # Height (Z)
    pt1 = Geom::Point3d.new(min.x, min.y, min.z)
    pt2 = Geom::Point3d.new(min.x, min.y, max.z)
    offset = Geom::Vector3d.new(-offset_dist, 0, 0)
    dim = entities.add_dimension_linear(pt1, pt2, offset) rescue nil
    dim.arrow_type = 0 if dim
    dims << dim
    
    # Depth (Y)
    pt1 = Geom::Point3d.new(min.x, min.y, min.z)
    pt2 = Geom::Point3d.new(min.x, max.y, min.z)
    offset = Geom::Vector3d.new(-offset_dist, 0, 0)
    dim = entities.add_dimension_linear(pt1, pt2, offset) rescue nil
    dim.arrow_type = 0 if dim
    dims << dim
    
    dims.compact
  end
  
  def self.show_style_dialog(entity)
    dialog = UI::HtmlDialog.new({
      :dialog_title => "Export Options",
      :preferences_key => "com.viewexporter.options",
      :scrollable => true,
      :resizable => true,
      :width => 400,
      :height => 450,
      :style => UI::HtmlDialog::STYLE_DIALOG
    })
    
    dialog.add_action_callback("export") do |action_context, params|
      dialog.close
      style, add_dims = params.split(",")
      UI.start_timer(0.1, false) do
        views = capture_views(entity, style, add_dims == "true")
        show_preview_dialog(views) if views
      end
    end
    
    dialog.add_action_callback("cancel") do |action_context|
      dialog.close
    end
    
    html = <<-HTML
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; padding: 30px; background: #f5f5f5; }
        h2 { color: #333; margin-bottom: 20px; }
        .option { margin: 15px 0; }
        .option input { margin-right: 10px; }
        .option label { font-size: 16px; cursor: pointer; }
        .buttons { margin-top: 30px; text-align: center; }
        button { padding: 12px 30px; margin: 0 10px; font-size: 16px; cursor: pointer; border: none; border-radius: 5px; }
        .export-btn { background: #4CAF50; color: white; }
        .export-btn:hover { background: #45a049; }
        .cancel-btn { background: #999; color: white; }
        .cancel-btn:hover { background: #777; }
      </style>
    </head>
    <body>
      <h2>Select Rendering Style</h2>
      <div class="option">
        <input type="radio" id="hidden" name="style" value="0" checked>
        <label for="hidden">Hidden Line</label>
      </div>
      <div class="option">
        <input type="radio" id="shaded" name="style" value="1">
        <label for="shaded">Shaded</label>
      </div>
      <div class="option">
        <input type="radio" id="shaded_texture" name="style" value="2">
        <label for="shaded_texture">Shaded with Textures</label>
      </div>
      <div class="option">
        <input type="radio" id="wireframe" name="style" value="3">
        <label for="wireframe">Wireframe</label>
      </div>
      <hr style="margin: 25px 0; border: none; border-top: 1px solid #ddd;">
      <div class="option">
        <input type="checkbox" id="dimensions" checked>
        <label for="dimensions">Add Overall Dimensions</label>
      </div>
      <div class="buttons">
        <button class="export-btn" onclick="exportViews()">Export Views</button>
        <button class="cancel-btn" onclick="cancel()">Cancel</button>
      </div>
      <script>
        function exportViews() {
          const style = document.querySelector('input[name="style"]:checked').value;
          const dims = document.getElementById('dimensions').checked;
          window.location = 'skp:export@' + style + ',' + dims;
        }
        function cancel() {
          window.location = 'skp:cancel';
        }
      </script>
    </body>
    </html>
    HTML
    
    dialog.set_html(html)
    dialog.show
  end
  
  def self.capture_views(entity, style = "0", add_dimensions = false)
    return nil unless entity.is_a?(Sketchup::Group) || entity.is_a?(Sketchup::ComponentInstance)
    
    @entity = entity  # Store entity for later use
    
    model = Sketchup.active_model
    view = model.active_view
    camera = view.camera
    rendering_options = model.rendering_options
    
    # Store original settings
    original_eye = camera.eye
    original_target = camera.target
    original_up = camera.up
    original_render_mode = rendering_options['RenderMode']
    original_texture = rendering_options['Texture']
    original_inactive_hidden = rendering_options['InactiveHidden']
    original_instance_hidden = rendering_options['InstanceHidden']
    
    # Open entity
    entity.locked = false
    model.active_path = [entity]
    
    # HIDE EVERYTHING ELSE
    rendering_options['InactiveHidden'] = true
    rendering_options['InstanceHidden'] = true
    view.invalidate
    
    # Get bounds of the definition (local coordinates inside the group)
    bounds = model.active_entities.parent.bounds
    center = bounds.center
    
    # Add dimensions if requested
    dim_entities = []
    if add_dimensions
      dim_entities = add_boundary_dimensions(model.active_entities, bounds)
    end
    
    views = {}
    
    directions = {
      'Front' => [Geom::Vector3d.new(0, -1, 0), Geom::Vector3d.new(0, 0, 1)],
      'Back' => [Geom::Vector3d.new(0, 1, 0), Geom::Vector3d.new(0, 0, 1)],
      'Left' => [Geom::Vector3d.new(-1, 0, 0), Geom::Vector3d.new(0, 0, 1)],
      'Right' => [Geom::Vector3d.new(1, 0, 0), Geom::Vector3d.new(0, 0, 1)],
      'Top' => [Geom::Vector3d.new(0, 0, 1), Geom::Vector3d.new(0, 1, 0)],
      'Bottom' => [Geom::Vector3d.new(0, 0, -1), Geom::Vector3d.new(0, -1, 0)]
    }
    
    directions.each do |name, (direction, up)|
      size = [bounds.width, bounds.height, bounds.depth].max
      eye = center.offset(direction, size * 3.5)
      
      camera.set(eye, center, up)
      camera.perspective = false
      view.zoom_extents
      camera.height = camera.height * 1.25
      
      case style.to_i
      when 0 # Hidden Line
        rendering_options['RenderMode'] = 1
        rendering_options['Texture'] = false
      when 1 # Shaded
        rendering_options['RenderMode'] = 2
        rendering_options['Texture'] = false
      when 2 # Shaded with Textures
        rendering_options['RenderMode'] = 2
        rendering_options['Texture'] = true
      when 3 # Wireframe
        rendering_options['RenderMode'] = 0
      end
      
      view.invalidate
      sleep(0.2)
      
      temp_file = File.join(ENV['TEMP'] || '/tmp', "view_#{name}.png")
      view.write_image(temp_file, 1000, 750, true, 0.0)
      views[name] = temp_file
    end
    
    # Remove dimensions BEFORE closing context
    if add_dimensions && !dim_entities.empty?
      dim_entities.each { |dim| model.active_entities.erase_entities(dim) rescue nil }
    end
    
    # Restore
    model.active_path = nil
    camera.set(original_eye, original_target, original_up)
    rendering_options['RenderMode'] = original_render_mode
    rendering_options['Texture'] = original_texture
    rendering_options['InactiveHidden'] = original_inactive_hidden
    rendering_options['InstanceHidden'] = original_instance_hidden
    view.invalidate
    
    views
  end
  
  def self.show_preview_dialog(views)
    @views = views
    
    @dialog = UI::HtmlDialog.new({
      :dialog_title => "View Exporter",
      :preferences_key => "com.viewexporter.preview",
      :scrollable => true,
      :resizable => true,
      :width => 900,
      :height => 700,
      :style => UI::HtmlDialog::STYLE_DIALOG
    })
    
    @dialog.add_action_callback("save_pdf") do |action_context|
      save_to_pdf(@views)
    end
    
    @dialog.add_action_callback("save_dxf") do |action_context|
      save_to_dxf(@views, @entity)
    end
    
    @dialog.add_action_callback("close") do |action_context|
      @dialog.close
    end
    
    html = generate_html(views)
    @dialog.set_html(html)
    @dialog.show
  end
  
  def self.generate_html(views)
    images_html = views.map do |name, path|
      base64 = Base64.strict_encode64(File.binread(path))
      "<div class='view-item'>
        <h3>#{name}</h3>
        <img src='data:image/png;base64,#{base64}' />
      </div>"
    end.join("\n")
    
    <<-HTML
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        h1 { text-align: center; color: #333; }
        .container { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
        .view-item { background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
        .view-item h3 { margin: 0 0 10px 0; color: #555; text-align: center; }
        .view-item img { width: 100%; height: auto; border: 1px solid #ddd; }
        .buttons { text-align: center; margin: 20px 0; }
        button { padding: 12px 30px; margin: 0 10px; font-size: 16px; cursor: pointer; border: none; border-radius: 5px; }
        .save-btn { background: #4CAF50; color: white; }
        .save-btn:hover { background: #45a049; }
        .close-btn { background: #f44336; color: white; }
        .close-btn:hover { background: #da190b; }
      </style>
    </head>
    <body>
      <h1>Standard Views Preview</h1>
      <div class="buttons">
        <button class="save-btn" onclick="savePDF()">Save as PDF</button>
        <button class="save-btn" onclick="saveDXF()">Save as DXF</button>
        <button class="close-btn" onclick="closeDialog()">Close</button>
      </div>
      <div class="container">
        #{images_html}
      </div>
      <script>
        function savePDF() {
          window.location = 'skp:save_pdf';
        }
        function saveDXF() {
          window.location = 'skp:save_dxf';
        }
        function closeDialog() {
          window.location = 'skp:close';
        }
      </script>
    </body>
    </html>
    HTML
  end
  
  def self.save_to_pdf(views)
    pdf_path = UI.savepanel("Save PDF", "", "views.pdf")
    return unless pdf_path
    
    pdf_path += '.pdf' unless pdf_path.downcase.end_with?('.pdf')
    html_path = pdf_path.sub('.pdf', '.html')
    
    images_html = views.map do |name, path|
      base64 = Base64.strict_encode64(File.binread(path))
      "<div style='page-break-after: always; text-align: center; padding: 20px;'>
        <h2>#{name}</h2>
        <img src='data:image/png;base64,#{base64}' style='max-width: 90%; height: auto;' />
      </div>"
    end.join("\n")
    
    html = <<-HTML
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; margin: 0; }
        @media print { 
          body { margin: 0; }
          h2 { margin-top: 20px; }
        }
      </style>
    </head>
    <body>#{images_html}</body>
    </html>
    HTML
    
    File.write(html_path, html)
    UI.openURL("file:///#{html_path}")
    UI.messagebox("HTML file created. Print to PDF from your browser (Ctrl+P):\n#{html_path}")
  end
  
  def self.write_dxf(path, lines, texts)
    File.open(path, 'w') do |f|
      f.puts "0\nSECTION\n2\nHEADER\n0\nENDSEC"
      f.puts "0\nSECTION\n2\nENTITIES"
      
      lines.each do |x1, y1, x2, y2|
        f.puts "0\nLINE\n8\n0\n10\n#{x1}\n20\n#{y1}\n30\n0.0\n11\n#{x2}\n21\n#{y2}\n31\n0.0"
      end
      
      texts.each do |txt, x, y|
        f.puts "0\nTEXT\n8\n0\n10\n#{x}\n20\n#{y}\n30\n0.0\n40\n10.0\n1\n#{txt}"
      end
      
      f.puts "0\nENDSEC\n0\nEOF"
    end
  end
  
  def self.collect_edges(entities, transformation = Geom::Transformation.new)
    edges = []
    entities.each do |e|
      if e.is_a?(Sketchup::Edge)
        p1 = e.start.position.transform(transformation)
        p2 = e.end.position.transform(transformation)
        edges << [p1, p2]
      elsif e.is_a?(Sketchup::Face)
        e.edges.each do |edge|
          p1 = edge.start.position.transform(transformation)
          p2 = edge.end.position.transform(transformation)
          edges << [p1, p2]
        end
      elsif e.is_a?(Sketchup::Group)
        edges.concat(collect_edges(e.entities, transformation * e.transformation))
      elsif e.is_a?(Sketchup::ComponentInstance)
        edges.concat(collect_edges(e.definition.entities, transformation * e.transformation))
      end
    end
    edges.uniq
  end
  
  def self.save_to_dxf(views, entity)
    dxf_path = UI.savepanel("Save DXF", "", "views.dxf")
    return unless dxf_path
    
    dxf_path += '.dxf' unless dxf_path.downcase.end_with?('.dxf')
    
    bounds = entity.bounds
    max_size = [bounds.width, bounds.height, bounds.depth].max
    spacing = max_size * 1.5
    center = bounds.center
    
    # Collect all edges from the entity
    entities = entity.is_a?(Sketchup::Group) ? entity.entities : entity.definition.entities
    all_edges = collect_edges(entities, entity.transformation)
    
    lines = []
    texts = []
    
    positions = {
      'Front' => [0, 0, [1,0,0], [0,0,1]],
      'Right' => [spacing, 0, [0,1,0], [0,0,1]],
      'Back' => [spacing * 2, 0, [-1,0,0], [0,0,1]],
      'Left' => [0, -spacing, [0,-1,0], [0,0,1]],
      'Top' => [spacing, -spacing, [1,0,0], [0,1,0]],
      'Bottom' => [spacing * 2, -spacing, [1,0,0], [0,-1,0]]
    }
    
    positions.each do |view_name, (ox, oy, x_axis, y_axis)|
      next unless views[view_name]
      
      all_edges.each do |p1, p2|
        x1 = ox + (p1.x - center.x) * x_axis[0] + (p1.y - center.y) * x_axis[1] + (p1.z - center.z) * x_axis[2]
        y1 = oy + (p1.x - center.x) * y_axis[0] + (p1.y - center.y) * y_axis[1] + (p1.z - center.z) * y_axis[2]
        x2 = ox + (p2.x - center.x) * x_axis[0] + (p2.y - center.y) * x_axis[1] + (p2.z - center.z) * x_axis[2]
        y2 = oy + (p2.x - center.x) * y_axis[0] + (p2.y - center.y) * y_axis[1] + (p2.z - center.z) * y_axis[2]
        
        lines << [x1, y1, x2, y2] unless (x1 - x2).abs < 0.001 && (y1 - y2).abs < 0.001
      end
      
      texts << [view_name, ox, oy - max_size * 0.2]
    end
    
    write_dxf(dxf_path, lines, texts)
    UI.messagebox("DXF file created successfully:\n#{dxf_path}")
  end
  
  def self.run
    model = Sketchup.active_model
    selection = model.selection
    
    if selection.empty?
      UI.messagebox("Please select a group or component first.")
      return
    end
    
    entity = selection.first
    unless entity.is_a?(Sketchup::Group) || entity.is_a?(Sketchup::ComponentInstance)
      UI.messagebox("Please select a group or component.")
      return
    end
    
    UI.start_timer(0.1, false) do
      show_style_dialog(entity)
    end
  end
  
end

# Add menu item
unless file_loaded?(__FILE__)
  menu = UI.menu('Plugins')
  menu.add_item('Export Standard Views') { ViewExporter.run }
  file_loaded(__FILE__)
end