# Photo Frame Tool

A web-based photo framing tool with Windows 95-style UI and 3D rotating text.

## Features

- **Single Image Mode**: Add frames to individual photos
- **2-in-1 Dual Mode**: Frame two images side by side with customizable spacing
- **3D Rotating Text**: WebGL-powered "Photo" text with rough texture
- **Windows 95 UI**: Classic retro interface styling
- **Color Customization**: 
  - Manual color picker
  - Random color palette generator
  - 4 color preset buttons
- **Adjustable Controls**:
  - Frame width (single mode)
  - Image gap and margin (dual mode)
- **High-Quality Download**: Full resolution output matching preview proportions

## Usage

1. Open `index.html` in a web browser
2. **Single Mode**: Upload one image and adjust frame settings
3. **Dual Mode**: Toggle the "2-in-1" switch to upload two images
4. Customize colors using the color picker or preset buttons
5. Adjust spacing with the sliders
6. Download your framed photo(s)

## Controls

### Single Mode
- **Frame Width**: Adjusts the border thickness around the image
- **Frame Color**: Choose from color picker or preset palette

### Dual Mode (2-in-1)
- **Image Gap**: Space between the two images
- **Margin**: Border space around the entire frame
- **Frame Color**: Applied to the outer border

## Technical Details

- Pure HTML, CSS, and JavaScript
- WebGL/Three.js for 3D text rendering
- Canvas API for image processing
- Responsive design with mobile support
- No external dependencies except Three.js CDN

## Files

- `index.html` - Main application structure
- `style.css` - Windows 95-style UI and responsive layout
- `script.js` - Image processing, 3D rendering, and UI logic

## Browser Compatibility

Works in modern browsers that support:
- WebGL for 3D text
- HTML5 Canvas API
- CSS3 features
- File API for image uploads

## License

This project is open source and available under the MIT License.