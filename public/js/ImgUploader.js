// Image Uploader JavaScript
document.addEventListener('DOMContentLoaded', function() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const uploadForm = document.getElementById('uploadForm');
    const uploadBtn = document.getElementById('uploadBtn');
    const imagesGrid = document.getElementById('imagesGrid');

    // Drag and drop functionality
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
    });

    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect(files);
        }
    });

    // Click to upload
    uploadArea.addEventListener('click', function() {
        fileInput.click();
    });

    // File input change
    fileInput.addEventListener('change', function(e) {
        handleFileSelect(e.target.files);
    });

    // Handle file selection
    function handleFileSelect(files) {
        if (files.length > 0) {
            uploadBtn.disabled = false;
            uploadBtn.innerHTML = `<i class="fa fa-upload"></i> Upload ${files.length} Image(s)`;
        }
    }

    // Form submission
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData();
            const files = fileInput.files;
            
            if (files.length === 0) {
                showStatus('Please select at least one image.', 'error');
                return;
            }

            // Add files to FormData
            for (let i = 0; i < files.length; i++) {
                formData.append('images', files[i]);
            }

            // Show progress
            uploadBtn.disabled = true;
            uploadBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Uploading...';

            // Upload images
            fetch('/api/upload-images', {
                method: 'POST',
                body: formData
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showStatus(`Successfully uploaded ${data.uploadedCount} image(s)!`, 'success');
                    loadUploadedImages();
                    uploadForm.reset();
                    uploadBtn.disabled = false;
                    uploadBtn.innerHTML = '<i class="fa fa-upload"></i> Upload Images';
                } else {
                    showStatus('Upload failed: ' + data.message, 'error');
                    uploadBtn.disabled = false;
                    uploadBtn.innerHTML = '<i class="fa fa-upload"></i> Upload Images';
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showStatus('Upload failed: ' + error.message, 'error');
                uploadBtn.disabled = false;
                uploadBtn.innerHTML = '<i class="fa fa-upload"></i> Upload Images';
            });
        });
    }

    // Show status message
    function showStatus(message, type) {
        // Remove existing status
        const existingStatus = document.querySelector('.upload-status');
        if (existingStatus) {
            existingStatus.remove();
        }

        // Create new status
        const status = document.createElement('div');
        status.className = `upload-status ${type}`;
        status.textContent = message;
        
        // Insert after upload options
        const uploadOptions = document.querySelector('.upload-options');
        uploadOptions.parentNode.insertBefore(status, uploadOptions.nextSibling);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (status.parentNode) {
                status.remove();
            }
        }, 5000);
    }

    // Load uploaded images
    function loadUploadedImages() {
        fetch('/api/uploaded-images')
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayImages(data.images);
                }
            })
            .catch(error => {
                console.error('Error loading images:', error);
            });
    }

    // Display images
    function displayImages(images) {
        if (!imagesGrid) return;

        imagesGrid.innerHTML = '';

        if (images.length === 0) {
            imagesGrid.innerHTML = '<p style="text-align: center; color: #666; grid-column: 1 / -1;">No images uploaded yet.</p>';
            return;
        }

        images.forEach(image => {
            const imageItem = document.createElement('div');
            imageItem.className = 'image-item';
            imageItem.innerHTML = `
                <img src="/uploads/${image.filename}" alt="${image.originalName}">
                <div class="image-info">
                    <h4>${image.originalName}</h4>
                    <p>${formatFileSize(image.size)} • ${formatDate(image.uploadedAt)}</p>
                </div>
                <div class="image-actions">
                    <button onclick="deleteImage('${image._id}')">Delete</button>
                </div>
            `;
            imagesGrid.appendChild(imageItem);
        });
    }

    // Format file size
    function formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Format date
    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    }

    // Delete image
    window.deleteImage = function(imageId) {
        if (confirm('Are you sure you want to delete this image?')) {
            fetch(`/api/delete-image/${imageId}`, {
                method: 'DELETE'
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showStatus('Image deleted successfully!', 'success');
                    loadUploadedImages();
                } else {
                    showStatus('Failed to delete image: ' + data.message, 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showStatus('Failed to delete image: ' + error.message, 'error');
            });
        }
    };

    // Load images on page load
    loadUploadedImages();
});
