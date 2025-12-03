# Edge Banding Test Components Generator

This directory contains scripts to generate test components with edge-banding properties for testing the AutoNestCut extension.

## Quick Start

### Method 1: Using Open Toolbar (Recommended)
1. Open SketchUp
2. Go to **Window > Open Toolbar**
3. Navigate to this directory: `AutoNestCut_Clean_Workspace`
4. Double-click on `GENERATE_TEST_COMPONENTS.rb`
5. Test components will be automatically generated in your model

### Method 2: Using Extensions Menu
1. Load the extension by running `test_edge_banding_generator.rb` from the Ruby Console
2. Go to **Extensions > AutoNestCut Test Tools**
3. Select "Generate Test Components with Edge Banding"

## Generated Components

The script creates 5 test components with different edge-banding configurations:

1. **Cabinet_Door_1** (400×600×18mm)
   - Material: White_Melamine
   - Edge Banding: PVC_White_2mm (All 4 edges)
   - Grain: Length direction

2. **Cabinet_Door_2** (350×550×18mm)
   - Material: Oak_Veneer
   - Edge Banding: Wood_Edge_1mm (2 long edges)
   - Grain: Length direction

3. **Shelf_Panel** (800×300×18mm)
   - Material: White_Melamine
   - Edge Banding: PVC_White_2mm (All 4 edges)
   - Grain: Width direction

4. **Back_Panel** (1200×800×6mm)
   - Material: Plywood
   - Edge Banding: None
   - Grain: Any direction

5. **Drawer_Front** (450×150×18mm)
   - Material: Oak_Veneer
   - Edge Banding: Wood_Edge_1mm (2 long edges)
   - Grain: Width direction

## Edge Banding Properties

Each component includes the following custom attributes:
- `edge_banding`: Type of edge banding material
- `edge_banding_type`: Detailed edge banding specification
- `edge_banding_length`: Total length of edge banding required (mm)
- `edge_banding_edges`: Which edges receive banding
- `grain_direction`: Wood grain orientation (L/W/Any)
- `material_override`: Material specification

## Additional Tools

The extension also provides tools to:
- **Add Edge Banding to Selected Components**: Adds edge banding properties to existing components
- **Clear Edge Banding from Selected Components**: Removes edge banding properties

## Testing the Extension

After generating the test components:
1. Open the AutoNestCut extension
2. Generate a cut list with the test components
3. The extension should now process edge banding information
4. Check the report for edge banding details (when implementation is complete)

## Notes

- The empty edge banding tables have been removed from the current report until the implementation is completed
- Test components are positioned automatically to avoid overlap
- All components use realistic woodworking dimensions and materials
- Edge banding calculations are based on component perimeters