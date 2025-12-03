# Force reload AutoNestCut extension
begin
  # Clear loaded files
  $LOADED_FEATURES.reject! { |f| f.include?('AutoNestCut') }
  
  # Remove constants
  Object.send(:remove_const, :AutoNestCut) if defined?(AutoNestCut)
  
  # Reload extension
  load File.join(__dir__, 'Extension', 'autonestcut.rb')
  
  puts "✅ AutoNestCut extension force reloaded"
rescue => e
  puts "❌ Error reloading: #{e.message}"
end