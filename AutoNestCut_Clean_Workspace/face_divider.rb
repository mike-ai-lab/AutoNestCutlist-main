require 'sketchup.rb'

module FaceDivider
  
  def self.divide_face
    model = Sketchup.active_model
    selection = model.selection
    
    unless selection.length == 1 && selection[0].is_a?(Sketchup::Face)
      UI.messagebox("Please select a single face to divide.")
      return
    end
    
    face = selection[0]
    
    # Get user input
    prompts = ["Number of Panels:", "Spacing Between Panels:"]
    defaults = ["2", "3"]
    input = UI.inputbox(prompts, defaults, "Divide Door Face")
    
    return unless input
    
    num_panels = input[0].to_i
    spacing = input[1].to_s.to_l
    
    if num_panels < 1
      UI.messagebox("Number of panels must be at least 1.")
      return
    end
    
    # Get face bounds
    bounds = face.bounds
    origin = bounds.min
    width = bounds.width
    height = bounds.height
    
    # Calculate dimensions
    total_spacing = spacing * (num_panels - 1)
    
    if total_spacing >= width
      UI.messagebox("Spacing is too large for the face width.")
      return
    end
    
    panel_width = (width - total_spacing) / num_panels
    
    # Start operation
    model.start_operation('Divide Face', true)
    
    entities = face.parent.entities
    face_normal = face.normal
    
    # Create divided panels
    num_panels.times do |i|
      x_offset = i * (panel_width + spacing)
      
      pt1 = origin.offset([x_offset, 0, 0])
      pt2 = origin.offset([x_offset + panel_width, 0, 0])
      pt3 = origin.offset([x_offset + panel_width, height, 0])
      pt4 = origin.offset([x_offset, height, 0])
      
      new_face = entities.add_face(pt1, pt2, pt3, pt4)
      new_face.reverse! if new_face.normal.dot(face_normal) < 0
    end
    
    # Delete original face
    face.erase!
    
    model.commit_operation
    
    UI.messagebox("Created #{num_panels} panels.\nPanel width: #{panel_width.to_l}\nTotal door width: #{width.to_l}")
  end
  
  unless file_loaded?(__FILE__)
    menu = UI.menu('Plugins')
    menu.add_item('Divide Face') { self.divide_face }
    file_loaded(__FILE__)
  end
  
end
