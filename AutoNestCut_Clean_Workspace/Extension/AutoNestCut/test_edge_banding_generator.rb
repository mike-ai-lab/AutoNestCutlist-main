# Test Edge Banding Component Generator
# This script creates test components with edge-banding properties for testing the extension

module AutoNestCut
  class TestEdgeBandingGenerator
    
    def self.generate_test_components
      model = Sketchup.active_model
      model.start_operation('Generate Test Edge Banding Components', true)
      
      begin
        # Clear existing entities
        model.entities.clear!
        
        # Define test components with edge banding properties
        test_components = [
          {
            name: 'Cabinet_Door_1',
            width: 400,
            height: 600,
            thickness: 18,
            material: 'White_Melamine',
            edge_banding: 'PVC_White_2mm',
            grain_direction: 'L'
          },
          {
            name: 'Cabinet_Door_2', 
            width: 350,
            height: 550,
            thickness: 18,
            material: 'Oak_Veneer',
            edge_banding: 'Wood_Edge_1mm',
            grain_direction: 'L'
          },
          {
            name: 'Shelf_Panel',
            width: 800,
            height: 300,
            thickness: 18,
            material: 'White_Melamine',
            edge_banding: 'PVC_White_2mm',
            grain_direction: 'W'
          },
          {
            name: 'Back_Panel',
            width: 1200,
            height: 800,
            thickness: 6,
            material: 'Plywood',
            edge_banding: 'None',
            grain_direction: 'Any'
          },
          {
            name: 'Drawer_Front',
            width: 450,
            height: 150,
            thickness: 18,
            material: 'Oak_Veneer',
            edge_banding: 'Wood_Edge_1mm',
            grain_direction: 'W'
          }
        ]
        
        x_offset = 0
        y_offset = 0
        
        test_components.each_with_index do |comp_data, index|
          # Create component definition
          definition = model.definitions.add(comp_data[:name])
          
          # Create the geometry (a simple box)
          width_mm = comp_data[:width]
          height_mm = comp_data[:height] 
          thickness_mm = comp_data[:thickness]
          
          # Convert to SketchUp units (inches)
          width = width_mm.mm
          height = height_mm.mm
          thickness = thickness_mm.mm
          
          # Create box geometry
          pts = [
            [0, 0, 0],
            [width, 0, 0],
            [width, height, 0],
            [0, height, 0]
          ]
          
          face = definition.entities.add_face(pts)
          face.pushpull(thickness)
          
          # Set material with proper colors
          material = model.materials.add(comp_data[:material])
          
          # Set material colors based on type
          case comp_data[:material]
          when 'White_Melamine'
            material.color = Sketchup::Color.new(245, 245, 245)  # Light gray/white
          when 'Oak_Veneer'
            material.color = Sketchup::Color.new(160, 120, 80)   # Oak brown
          when 'Plywood'
            material.color = Sketchup::Color.new(200, 180, 140)  # Light wood
          else
            material.color = Sketchup::Color.new(200, 200, 200)  # Default gray
          end
          
          definition.entities.each { |entity| entity.material = material if entity.respond_to?(:material=) }
          
          # Create component instance
          transformation = Geom::Transformation.new([x_offset.mm, y_offset.mm, 0])
          instance = model.entities.add_instance(definition, transformation)
          
          # Add text label showing component properties
          label_text = "#{comp_data[:name]}\n#{width_mm}x#{height_mm}x#{thickness_mm}mm\nMaterial: #{comp_data[:material]}\nEdge: #{comp_data[:edge_banding]}\nGrain: #{comp_data[:grain_direction]}"
          text_position = [x_offset.mm, (y_offset + height_mm + 20).mm, 0]
          text_entity = model.entities.add_text(label_text, text_position)
          text_entity.vector = [0, 0, 1]  # Face up
          
          # Add edge banding visual indicators (colored lines on edges)
          if comp_data[:edge_banding] != 'None'
            # Get the face edges for visual indication
            bottom_face = nil
            definition.entities.each do |entity|
              if entity.is_a?(Sketchup::Face) && entity.normal.z.abs < 0.1  # Bottom face
                bottom_face = entity
                break
              end
            end
            
            if bottom_face
              # Add colored construction lines to show edge banding
              edge_color = comp_data[:edge_banding].include?('White') ? 'red' : 'blue'
              
              bottom_face.edges.each do |edge|
                # Create construction line along edge
                cline = definition.entities.add_cline(edge.start.position, edge.end.position)
                cline.stipple = '-'  # Dashed line
              end
            end
          end
          
          # Set custom attributes for edge banding on both instance and definition
          instance.set_attribute('AutoNestCut', 'edge_banding', comp_data[:edge_banding])
          instance.set_attribute('AutoNestCut', 'grain_direction', comp_data[:grain_direction])
          instance.set_attribute('AutoNestCut', 'material_override', comp_data[:material])
          
          # Also set on definition for consistency
          definition.set_attribute('AutoNestCut', 'edge_banding', comp_data[:edge_banding])
          definition.set_attribute('AutoNestCut', 'grain_direction', comp_data[:grain_direction])
          definition.set_attribute('AutoNestCut', 'material_override', comp_data[:material])
          
          # Set additional edge banding details
          if comp_data[:edge_banding] != 'None'
            # Calculate edge banding lengths
            perimeter = 2 * (width_mm + height_mm)
            instance.set_attribute('AutoNestCut', 'edge_banding_length', perimeter)
            instance.set_attribute('AutoNestCut', 'edge_banding_type', comp_data[:edge_banding])
            definition.set_attribute('AutoNestCut', 'edge_banding_length', perimeter)
            definition.set_attribute('AutoNestCut', 'edge_banding_type', comp_data[:edge_banding])
            
            # Set which edges get banding (for testing different scenarios)
            case comp_data[:edge_banding]
            when 'PVC_White_2mm'
              instance.set_attribute('AutoNestCut', 'edge_banding_edges', 'All_4_edges')
              definition.set_attribute('AutoNestCut', 'edge_banding_edges', 'All_4_edges')
            when 'Wood_Edge_1mm'
              instance.set_attribute('AutoNestCut', 'edge_banding_edges', '2_long_edges')
              definition.set_attribute('AutoNestCut', 'edge_banding_edges', '2_long_edges')
            end
          end
          
          # Position next component (account for text label height)
          x_offset += width_mm + 100
          if x_offset > 2000
            x_offset = 0
            y_offset += height_mm + 150  # Extra space for text labels
          end
        end
        
        # Zoom to fit all components
        model.active_view.zoom_extents
        
        model.commit_operation
        
        puts "Generated #{test_components.length} test components with edge banding properties"
        
      rescue => e
        model.abort_operation
        puts "Error generating test components: #{e.message}"
        puts e.backtrace
      end
    end
    
    # Method to add edge banding properties to existing selected components
    def self.add_edge_banding_to_selection
      model = Sketchup.active_model
      selection = model.selection
      
      return if selection.empty?
      
      model.start_operation('Add Edge Banding Properties', true)
      
      begin
        edge_banding_types = ['PVC_White_2mm', 'Wood_Edge_1mm', 'ABS_Black_1mm', 'Veneer_Edge_0.5mm']
        
        selection.each_with_index do |entity, index|
          next unless entity.is_a?(Sketchup::ComponentInstance)
          
          # Cycle through different edge banding types
          edge_banding = edge_banding_types[index % edge_banding_types.length]
          
          # Set edge banding attributes
          entity.set_attribute('AutoNestCut', 'edge_banding', edge_banding)
          entity.set_attribute('AutoNestCut', 'edge_banding_type', edge_banding)
          
          # Calculate bounding box for edge length calculation
          bounds = entity.bounds
          width = bounds.width.to_mm
          height = bounds.height.to_mm
          
          # Calculate perimeter for edge banding length
          perimeter = 2 * (width + height)
          entity.set_attribute('AutoNestCut', 'edge_banding_length', perimeter)
          
          # Set edge configuration based on type
          case edge_banding
          when 'PVC_White_2mm', 'ABS_Black_1mm'
            entity.set_attribute('AutoNestCut', 'edge_banding_edges', 'All_4_edges')
          when 'Wood_Edge_1mm', 'Veneer_Edge_0.5mm'
            entity.set_attribute('AutoNestCut', 'edge_banding_edges', '2_long_edges')
          end
          
          # Set grain direction
          grain_directions = ['L', 'W', 'Any']
          grain = grain_directions[index % grain_directions.length]
          entity.set_attribute('AutoNestCut', 'grain_direction', grain)
        end
        
        model.commit_operation
        puts "Added edge banding properties to #{selection.length} selected components"
        
      rescue => e
        model.abort_operation
        puts "Error adding edge banding properties: #{e.message}"
      end
    end
    
    # Method to display component information
    def self.show_component_info
      model = Sketchup.active_model
      selection = model.selection
      
      if selection.empty?
        UI.messagebox("Please select one or more components to view their properties.")
        return
      end
      
      info_text = "Component Information:\n\n"
      
      selection.each_with_index do |entity, index|
        next unless entity.is_a?(Sketchup::ComponentInstance)
        
        info_text += "Component #{index + 1}: #{entity.definition.name}\n"
        
        # Get dimensions
        bounds = entity.bounds
        width = bounds.width.to_mm.round(1)
        height = bounds.height.to_mm.round(1)
        depth = bounds.depth.to_mm.round(1)
        info_text += "  Dimensions: #{width} x #{height} x #{depth} mm\n"
        
        # Get edge banding info
        edge_banding = entity.get_attribute('AutoNestCut', 'edge_banding') || 'None'
        grain_direction = entity.get_attribute('AutoNestCut', 'grain_direction') || 'Not set'
        material_override = entity.get_attribute('AutoNestCut', 'material_override') || 'Default'
        
        info_text += "  Edge Banding: #{edge_banding}\n"
        info_text += "  Grain Direction: #{grain_direction}\n"
        info_text += "  Material: #{material_override}\n"
        
        if edge_banding != 'None'
          edge_length = entity.get_attribute('AutoNestCut', 'edge_banding_length')
          edge_config = entity.get_attribute('AutoNestCut', 'edge_banding_edges')
          info_text += "  Edge Length: #{edge_length.round(1)} mm\n" if edge_length
          info_text += "  Edge Config: #{edge_config}\n" if edge_config
        end
        
        info_text += "\n"
      end
      
      UI.messagebox(info_text, MB_OK)
    end
    
    # Method to clear all edge banding properties from selection
    def self.clear_edge_banding_from_selection
      model = Sketchup.active_model
      selection = model.selection
      
      return if selection.empty?
      
      model.start_operation('Clear Edge Banding Properties', true)
      
      begin
        selection.each do |entity|
          next unless entity.is_a?(Sketchup::ComponentInstance)
          
          # Remove edge banding attributes
          entity.delete_attribute('AutoNestCut', 'edge_banding')
          entity.delete_attribute('AutoNestCut', 'edge_banding_type')
          entity.delete_attribute('AutoNestCut', 'edge_banding_length')
          entity.delete_attribute('AutoNestCut', 'edge_banding_edges')
        end
        
        model.commit_operation
        puts "Cleared edge banding properties from #{selection.length} selected components"
        
      rescue => e
        model.abort_operation
        puts "Error clearing edge banding properties: #{e.message}"
      end
    end
  end
end

# Add menu items to the Extensions menu for easy access
unless file_loaded?(__FILE__)
  if defined?(AutoNestCut::TestEdgeBandingGenerator)
    extensions_menu = UI.menu('Extensions')
    autonest_menu = extensions_menu.add_submenu('AutoNestCut Test Tools')
    
    autonest_menu.add_item('Generate Test Components with Edge Banding') {
      AutoNestCut::TestEdgeBandingGenerator.generate_test_components
    }
    
    autonest_menu.add_item('Add Edge Banding to Selected Components') {
      AutoNestCut::TestEdgeBandingGenerator.add_edge_banding_to_selection
    }
    
    autonest_menu.add_item('Clear Edge Banding from Selected Components') {
      AutoNestCut::TestEdgeBandingGenerator.clear_edge_banding_from_selection
    }
    
    autonest_menu.add_item('Show Component Information') {
      AutoNestCut::TestEdgeBandingGenerator.show_component_info
    }
    
    file_loaded(__FILE__)
  end
end