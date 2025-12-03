require 'json'
require_relative '../util'
require_relative '../config'

module AutoNestCut
  class ProfessionalPDFGenerator
    
    def initialize
      @temp_html_file = nil
    end
    
    def generate_professional_pdf(html_content_string, settings = {})
      puts "DEBUG: Generating professional PDF with pre-generated HTML content"
      puts "DEBUG: HTML content length: #{html_content_string.length} characters"
      
      # Validate HTML content
      if html_content_string.nil? || html_content_string.empty?
        puts "ERROR: Empty HTML content provided"
        return nil
      end
      
      # Create temporary HTML file
      temp_dir = File.join(Dir.tmpdir, 'autonestcut_pdf')
      Dir.mkdir(temp_dir) unless Dir.exist?(temp_dir)
      
      timestamp = Time.now.strftime('%Y%m%d_%H%M%S')
      @temp_html_file = File.join(temp_dir, "professional_report_#{timestamp}.html")
      
      begin
        # Ensure HTML content includes all necessary sections
        validated_html = validate_and_enhance_html(html_content_string)
        File.write(@temp_html_file, validated_html, encoding: 'UTF-8')
        puts "DEBUG: Professional HTML written to: #{@temp_html_file}"
        puts "DEBUG: File size: #{File.size(@temp_html_file)} bytes"
      rescue => e
        puts "ERROR: Failed to write HTML file: #{e.message}"
        return nil
      end
      
      # Show PDF preview in browser
      show_pdf_preview(@temp_html_file)
      
      @temp_html_file
    end
    
    def show_pdf_preview(html_file_path)
      # Convert to file:// URL for cross-platform compatibility
      file_url = "file:///#{File.expand_path(html_file_path).gsub('\\', '/') }"
      
      puts "DEBUG: Opening PDF preview at: #{file_url}"
      
      # Open in default browser for PDF preview (non-blocking)
      Thread.new do
        begin
          if Sketchup.platform == :platform_win
            system("start \"\" \"#{file_url}\"")
          elsif Sketchup.platform == :platform_osx
            system("open \"#{file_url}\"")
          else
            system("xdg-open \"#{file_url}\"")
          end
        rescue => e
          puts "DEBUG: Error opening browser: #{e.message}"
        end
      end
    end
    
    private
    
    def validate_and_enhance_html(html_content)
      # Ensure HTML has all required sections
      required_sections = [
        'Project Summary',
        'Materials Used', 
        'Unique Part Types',
        'Sheet Inventory Summary',
        'Cut List & Part Details'
      ]
      
      missing_sections = []
      required_sections.each do |section|
        unless html_content.include?(section)
          missing_sections << section
        end
      end
      
      if missing_sections.any?
        puts "WARNING: Missing sections in PDF: #{missing_sections.join(', ')}"
      end
      
      # Add meta tags for better PDF rendering
      enhanced_html = html_content.gsub(
        '<head>',
        '<head>\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <meta name="format-detection" content="telephone=no">'
      )
      
      # Ensure proper encoding
      unless enhanced_html.include?('charset')
        enhanced_html = enhanced_html.gsub(
          '<head>',
          '<head>\n    <meta charset="UTF-8">'
        )
      end
      
      enhanced_html
    end
  end
end