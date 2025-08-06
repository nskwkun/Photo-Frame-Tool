const imageInput = document.getElementById('imageInput');
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const preview = document.getElementById('preview');
const frameColorInput = document.getElementById('frameColor');
const frameWidthInput = document.getElementById('frameWidth');
const frameWidthValue = document.getElementById('frameWidthValue');
const downloadBtn = document.getElementById('downloadBtn');
const downloadSection = document.querySelector('.download-section');
const regenerateColorsBtn = document.getElementById('regenerateColors');
const dualModeToggle = document.getElementById('dualModeToggle');
const singleUpload = document.getElementById('singleUpload');
const dualUpload = document.getElementById('dualUpload');
const spacingControls = document.getElementById('spacingControls');
const singleFrameWidth = document.getElementById('singleFrameWidth');
const imageInput1 = document.getElementById('imageInput1');
const imageInput2 = document.getElementById('imageInput2');
const imageGap = document.getElementById('imageGap');
const imageGapValue = document.getElementById('imageGapValue');
const marginSize = document.getElementById('marginSize');
const marginSizeValue = document.getElementById('marginSizeValue');

let originalImage = null;
let originalImage1 = null;
let originalImage2 = null;
let isDualMode = false;

imageInput.addEventListener('change', handleImageUpload);
frameColorInput.addEventListener('input', updateFrame);
frameColorInput.addEventListener('input', updateDualFrame);
frameWidthInput.addEventListener('input', updateFrameWidth);
downloadBtn.addEventListener('click', downloadImage);
regenerateColorsBtn.addEventListener('click', generateRandomColors);
dualModeToggle.addEventListener('change', toggleDualMode);
imageInput1.addEventListener('change', (e) => handleDualImageUpload(e, 1));
imageInput2.addEventListener('change', (e) => handleDualImageUpload(e, 2));
imageGap.addEventListener('input', updateImageGap);
marginSize.addEventListener('input', updateMarginSize);

function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            originalImage = img;
            drawImageWithFrame();
            downloadSection.style.display = 'block';
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function updateFrameWidth() {
    frameWidthValue.textContent = frameWidthInput.value + 'px';
    if (originalImage) {
        drawImageWithFrame();
    }
}

function updateFrame() {
    if (originalImage) {
        drawImageWithFrame();
    }
}

// Global variables for high quality download
let downloadCanvas = null;
let downloadCtx = null;

function drawImageWithFrame() {
    if (!originalImage) return;

    const frameWidth = parseInt(frameWidthInput.value);
    const frameColor = frameColorInput.value;
    
    // Get preview area dimensions and maintain aspect ratio (for display)
    const previewArea = document.querySelector('.preview-area');
    const previewRect = previewArea.getBoundingClientRect();
    const containerWidth = previewRect.width - 40; // Padding
    const containerHeight = previewRect.height - 40; // Padding
    
    // Use container aspect ratio to maintain consistency
    const containerRatio = containerWidth / containerHeight;
    
    let displayWidth = originalImage.width;
    let displayHeight = originalImage.height;
    const imgRatio = displayWidth / displayHeight;
    
    // Scale to fit container while maintaining aspect ratio (for display)
    if (imgRatio > containerRatio) {
        // Image is wider than container
        displayWidth = containerWidth;
        displayHeight = containerWidth / imgRatio;
    } else {
        // Image is taller than container
        displayHeight = containerHeight;
        displayWidth = containerHeight * imgRatio;
    }
    
    // Display canvas (scaled for preview)
    canvas.width = displayWidth + (frameWidth * 2);
    canvas.height = displayHeight + (frameWidth * 2);
    
    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(originalImage, frameWidth, frameWidth, displayWidth, displayHeight);
    
    // Create high-quality download canvas (original size with proportional frame)
    if (!downloadCanvas) {
        downloadCanvas = document.createElement('canvas');
        downloadCtx = downloadCanvas.getContext('2d');
    }
    
    // Calculate proportional frame width for original size
    const scaleRatio = originalImage.width / displayWidth;
    const originalFrameWidth = Math.round(frameWidth * scaleRatio);
    
    downloadCanvas.width = originalImage.width + (originalFrameWidth * 2);
    downloadCanvas.height = originalImage.height + (originalFrameWidth * 2);
    
    downloadCtx.fillStyle = frameColor;
    downloadCtx.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);
    downloadCtx.drawImage(originalImage, originalFrameWidth, originalFrameWidth, originalImage.width, originalImage.height);
    
    preview.innerHTML = '';
    preview.appendChild(canvas);
    canvas.style.display = 'block';
    
    // Change preview area background and remove any borders when image is loaded
    preview.style.background = 'transparent';
    preview.style.border = 'none';
    preview.style.boxShadow = 'none';
}

function downloadImage() {
    if (!downloadCanvas) return;
    
    const link = document.createElement('a');
    link.download = 'framed-photo.png';
    // Use the high-quality canvas for download instead of the preview canvas
    link.href = downloadCanvas.toDataURL('image/png', 1.0);
    link.click();
}

// Generate random hex color
function generateRandomColor() {
    const letters = '0123456789ABCDEF';
    let color = '#';
    for (let i = 0; i < 6; i++) {
        color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
}

// Generate and apply random colors to palette buttons
function generateRandomColors() {
    const colorBtns = [
        document.getElementById('colorBtn1'),
        document.getElementById('colorBtn2'),
        document.getElementById('colorBtn3'),
        document.getElementById('colorBtn4')
    ];
    
    colorBtns.forEach(btn => {
        const randomColor = generateRandomColor();
        btn.style.backgroundColor = randomColor;
        btn.dataset.color = randomColor;
    });
}

// Set up color button click handlers
function setupColorButtons() {
    const colorBtns = document.querySelectorAll('.color-btn');
    colorBtns.forEach(btn => {
        // Convert RGB to hex and set initial data-color attribute
        const rgb = window.getComputedStyle(btn).backgroundColor;
        const hex = rgbToHex(rgb);
        btn.dataset.color = hex;
        
        btn.addEventListener('click', () => {
            const color = btn.dataset.color;
            frameColorInput.value = color;
            if (isDualMode && (originalImage1 || originalImage2)) {
                drawDualImages();
            } else if (originalImage) {
                drawImageWithFrame();
            }
        });
    });
}

// Convert RGB string to hex
function rgbToHex(rgb) {
    const result = rgb.match(/\d+/g);
    if (!result || result.length < 3) return '#000000';
    
    const r = parseInt(result[0]);
    const g = parseInt(result[1]);
    const b = parseInt(result[2]);
    
    return '#' + [r, g, b].map(x => {
        const hex = x.toString(16);
        return hex.length === 1 ? '0' + hex : hex;
    }).join('');
}

// Toggle between single and dual mode
function toggleDualMode() {
    isDualMode = dualModeToggle.checked;
    
    if (isDualMode) {
        singleUpload.style.display = 'none';
        dualUpload.style.display = 'block';
        spacingControls.style.display = 'block';
        singleFrameWidth.style.display = 'none';
    } else {
        singleUpload.style.display = 'block';
        dualUpload.style.display = 'none';
        spacingControls.style.display = 'none';
        singleFrameWidth.style.display = 'block';
        // Reset to single mode
        originalImage1 = null;
        originalImage2 = null;
        if (originalImage) {
            drawImageWithFrame();
        } else {
            preview.innerHTML = '<p>Select photo</p>';
            preview.style.background = '#c0c0c0';
        }
    }
}

// Handle dual image upload
function handleDualImageUpload(event, imageNumber) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            if (imageNumber === 1) {
                originalImage1 = img;
            } else {
                originalImage2 = img;
            }
            drawDualImages();
            downloadSection.style.display = 'block';
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// Draw dual images with frame
function drawDualImages() {
    if (!originalImage1 && !originalImage2) return;

    const frameWidth = parseInt(frameWidthInput.value);
    const frameColor = frameColorInput.value;
    const gap = parseInt(imageGap.value);
    const margin = parseInt(marginSize.value);
    
    // Get preview area dimensions
    const previewArea = document.querySelector('.preview-area');
    const previewRect = previewArea.getBoundingClientRect();
    const containerWidth = previewRect.width - 40;
    const containerHeight = previewRect.height - 40;
    
    // Calculate individual image size (accounting for gap and margins)
    const availableWidth = containerWidth - gap - (margin * 2);
    const individualWidth = availableWidth / 2;
    const availableHeight = containerHeight - (margin * 2);
    
    let img1Width = 0, img1Height = 0;
    let img2Width = 0, img2Height = 0;
    
    // Calculate sizes for both images
    if (originalImage1) {
        const ratio1 = Math.min(individualWidth / originalImage1.width, availableHeight / originalImage1.height);
        img1Width = originalImage1.width * ratio1;
        img1Height = originalImage1.height * ratio1;
    }
    
    if (originalImage2) {
        const ratio2 = Math.min(individualWidth / originalImage2.width, availableHeight / originalImage2.height);
        img2Width = originalImage2.width * ratio2;
        img2Height = originalImage2.height * ratio2;
    }
    
    // Use the larger height for consistent layout
    const maxHeight = Math.max(img1Height, img2Height);
    const actualGap = gap > 0 ? gap * 1.5 : 0; // Scale up gap (2px gap, 3px margin ratio)
    // Scale margin to match gap visual appearance
    const actualMargin = margin > 0 ? margin : 0;
    const actualFrameWidth = margin > 0 ? Math.round(margin * 0.48) : 0; // Scale down frame width to match gap
    const totalWidth = img1Width + img2Width + actualGap + (actualMargin * 2) + (actualFrameWidth * 2);
    const totalHeight = maxHeight + (actualMargin * 2) + (actualFrameWidth * 2);
    
    // Display canvas
    canvas.width = totalWidth;
    canvas.height = totalHeight;
    
    // Fill background with frame color
    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw images
    let xPos = actualMargin + actualFrameWidth;
    
    if (originalImage1) {
        ctx.drawImage(originalImage1, xPos, actualMargin + actualFrameWidth + (maxHeight - img1Height) / 2, img1Width, img1Height);
        xPos += img1Width + actualGap;
    }
    
    if (originalImage2) {
        ctx.drawImage(originalImage2, xPos, actualMargin + actualFrameWidth + (maxHeight - img2Height) / 2, img2Width, img2Height);
    }
    
    // Create high-quality download canvas
    createDualDownloadCanvas(frameWidth, frameColor, gap, margin);
    
    preview.innerHTML = '';
    preview.appendChild(canvas);
    canvas.style.display = 'block';
    
    preview.style.background = 'transparent';
    preview.style.border = 'none';
    preview.style.boxShadow = 'none';
}

// Create high-quality download canvas for dual images
function createDualDownloadCanvas(frameWidth, frameColor, gap, margin) {
    if (!downloadCanvas) {
        downloadCanvas = document.createElement('canvas');
        downloadCtx = downloadCanvas.getContext('2d');
    }
    
    // Calculate scaling factor based on preview dimensions
    const previewArea = document.querySelector('.preview-area');
    const previewRect = previewArea.getBoundingClientRect();
    const containerWidth = previewRect.width - 40;
    const containerHeight = previewRect.height - 40;
    
    // Calculate individual image size (accounting for gap and margins) - same as preview
    const availableWidth = containerWidth - gap - (margin * 2);
    const individualWidth = availableWidth / 2;
    const availableHeight = containerHeight - (margin * 2);
    
    let img1Width = 0, img1Height = 0;
    let img2Width = 0, img2Height = 0;
    let previewImg1Width = 0, previewImg1Height = 0;
    let previewImg2Width = 0, previewImg2Height = 0;
    
    // Calculate preview sizes (same as in drawDualImages)
    if (originalImage1) {
        const ratio1 = Math.min(individualWidth / originalImage1.width, availableHeight / originalImage1.height);
        previewImg1Width = originalImage1.width * ratio1;
        previewImg1Height = originalImage1.height * ratio1;
        // Scale up to original resolution while maintaining preview proportions
        const scaleRatio1 = originalImage1.width / previewImg1Width;
        img1Width = originalImage1.width;
        img1Height = originalImage1.height;
    }
    
    if (originalImage2) {
        const ratio2 = Math.min(individualWidth / originalImage2.width, availableHeight / originalImage2.height);
        previewImg2Width = originalImage2.width * ratio2;
        previewImg2Height = originalImage2.height * ratio2;
        // Scale up to original resolution while maintaining preview proportions
        const scaleRatio2 = originalImage2.width / previewImg2Width;
        img2Width = originalImage2.width;
        img2Height = originalImage2.height;
    }
    
    // Calculate scale factor from preview to download
    const scaleRatio = originalImage1 ? originalImage1.width / previewImg1Width : (originalImage2 ? originalImage2.width / previewImg2Width : 1);
    
    const maxHeight = Math.max(img1Height, img2Height);
    const actualGap = (gap > 0 ? gap * 1.5 : 0) * scaleRatio; // Scale up gap and apply scale ratio
    const actualMargin = (margin > 0 ? margin : 0) * scaleRatio;
    const actualFrameWidth = (margin > 0 ? Math.round(margin * 0.48) : 0) * scaleRatio;
    const totalWidth = img1Width + img2Width + actualGap + (actualMargin * 2) + (actualFrameWidth * 2);
    const totalHeight = maxHeight + (actualMargin * 2) + (actualFrameWidth * 2);
    
    downloadCanvas.width = totalWidth;
    downloadCanvas.height = totalHeight;
    
    downloadCtx.fillStyle = frameColor;
    downloadCtx.fillRect(0, 0, downloadCanvas.width, downloadCanvas.height);
    
    let xPos = actualMargin + actualFrameWidth;
    
    if (originalImage1) {
        downloadCtx.drawImage(originalImage1, xPos, actualMargin + actualFrameWidth + (maxHeight - img1Height) / 2, img1Width, img1Height);
        xPos += img1Width + actualGap;
    }
    
    if (originalImage2) {
        downloadCtx.drawImage(originalImage2, xPos, actualMargin + actualFrameWidth + (maxHeight - img2Height) / 2, img2Width, img2Height);
    }
}

// Update image gap
function updateImageGap() {
    imageGapValue.textContent = imageGap.value + 'px';
    if (isDualMode && (originalImage1 || originalImage2)) {
        drawDualImages();
    }
}

// Update margin size
function updateMarginSize() {
    marginSizeValue.textContent = marginSize.value + 'px';
    if (isDualMode && (originalImage1 || originalImage2)) {
        drawDualImages();
    }
}

// Update dual frame when color changes
function updateDualFrame() {
    if (isDualMode && (originalImage1 || originalImage2)) {
        drawDualImages();
    }
}

// Initialize color buttons on page load
document.addEventListener('DOMContentLoaded', () => {
    setupColorButtons();
});

// Create WebGL 3D text with Three.js
document.addEventListener('DOMContentLoaded', function() {
    const canvas = document.getElementById('threejs-text');
    if (!canvas) return;
    
    // Get canvas size based on CSS
    const canvasRect = canvas.getBoundingClientRect();
    const canvasWidth = canvasRect.width;
    const canvasHeight = canvasRect.height;
    
    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, canvasWidth/canvasHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true });
    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000, 0);
    
    // Handle resize
    function handleResize() {
        const newRect = canvas.getBoundingClientRect();
        const newWidth = newRect.width;
        const newHeight = newRect.height;
        
        camera.aspect = newWidth / newHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(newWidth, newHeight);
    }
    
    window.addEventListener('resize', handleResize);
    
    // Create 3D Photo text using FontLoader
    const textGroup = new THREE.Group();
    
    // Create rough texture for the material
    const canvas2d = document.createElement('canvas');
    canvas2d.width = canvas2d.height = 64;
    const ctx2d = canvas2d.getContext('2d');
    
    // Create noise texture for roughness
    const imageData = ctx2d.createImageData(64, 64);
    for (let i = 0; i < imageData.data.length; i += 4) {
        const noise = Math.random() * 60 + 60;
        imageData.data[i] = noise;     // R
        imageData.data[i + 1] = noise; // G
        imageData.data[i + 2] = noise; // B
        imageData.data[i + 3] = 255;   // A
    }
    ctx2d.putImageData(imageData, 0, 0);
    
    const noiseTexture = new THREE.CanvasTexture(canvas2d);
    noiseTexture.wrapS = noiseTexture.wrapT = THREE.RepeatWrapping;
    noiseTexture.repeat.set(2, 2);
    
    const textMaterial = new THREE.MeshPhongMaterial({ 
        color: 0x505050,
        map: noiseTexture,
        shininess: 10,
        transparent: false
    });
    
    // Create simplified 3D text using multiple boxes to form letters
    // Letter P
    const pGroup = new THREE.Group();
    // Vertical bar
    const pVertical = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 0.4), textMaterial);
    pVertical.position.set(0, 0, 0);
    pGroup.add(pVertical);
    // Top horizontal
    const pTopH = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.4), textMaterial);
    pTopH.position.set(0.5, 0.9, 0);
    pGroup.add(pTopH);
    // Middle horizontal
    const pMidH = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.4), textMaterial);
    pMidH.position.set(0.4, 0.3, 0);
    pGroup.add(pMidH);
    // Right vertical
    const pRightV = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.4, 0.4), textMaterial);
    pRightV.position.set(0.8, 0.6, 0);
    pGroup.add(pRightV);
    pGroup.position.set(-2.5, 0, 0);
    textGroup.add(pGroup);
    
    // Letter h
    const hGroup = new THREE.Group();
    // Left vertical
    const hLeft = new THREE.Mesh(new THREE.BoxGeometry(0.2, 2, 0.4), textMaterial);
    hLeft.position.set(0, 0, 0);
    hGroup.add(hLeft);
    // Right vertical
    const hRight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1, 0.4), textMaterial);
    hRight.position.set(0.8, -0.5, 0);
    hGroup.add(hRight);
    // Horizontal
    const hHorizontal = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.2, 0.4), textMaterial);
    hHorizontal.position.set(0.5, 0.3, 0);
    hGroup.add(hHorizontal);
    hGroup.position.set(-1.2, 0, 0);
    textGroup.add(hGroup);
    
    // Letter o
    const oGroup = new THREE.Group();
    const oGeometry = new THREE.RingGeometry(0.3, 0.5, 16);
    const oMesh = new THREE.Mesh(oGeometry, textMaterial);
    // Make it 3D by adding depth
    const oGeometry3D = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const oHoleGeometry = new THREE.CylinderGeometry(0.3, 0.3, 0.5, 16);
    const oMesh3D = new THREE.Mesh(oGeometry3D, textMaterial);
    oMesh3D.rotation.z = Math.PI / 2;
    oGroup.add(oMesh3D);
    oGroup.position.set(0.2, 0, 0);
    textGroup.add(oGroup);
    
    // Letter t
    const tGroup = new THREE.Group();
    // Vertical
    const tVertical = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.8, 0.4), textMaterial);
    tVertical.position.set(0, -0.1, 0);
    tGroup.add(tVertical);
    // Horizontal
    const tHorizontal = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.4), textMaterial);
    tHorizontal.position.set(0, 0.6, 0);
    tGroup.add(tHorizontal);
    tGroup.position.set(1.4, 0, 0);
    textGroup.add(tGroup);
    
    // Letter o (second)
    const o2Group = new THREE.Group();
    const o2Geometry3D = new THREE.CylinderGeometry(0.5, 0.5, 0.4, 16);
    const o2Mesh3D = new THREE.Mesh(o2Geometry3D, textMaterial);
    o2Mesh3D.rotation.z = Math.PI / 2;
    o2Group.add(o2Mesh3D);
    o2Group.position.set(2.6, 0, 0);
    textGroup.add(o2Group);
    
    scene.add(textGroup);
    
    // Add lighting
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);
    
    camera.position.z = 5;
    
    // Animation loop
    function animate() {
        requestAnimationFrame(animate);
        
        // Rotate the text group
        textGroup.rotation.y += 0.01;
        
        renderer.render(scene, camera);
    }
    
    animate();
});