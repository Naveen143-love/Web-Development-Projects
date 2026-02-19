const images = [
    { id: 1, name: "Mountain Landscape", category: "nature", url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=500" },
    { id: 2, name: "City Skyline", category: "city", url: "https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=500" },
    { id: 3, name: "Cute Cat", category: "animals", url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500" },
    { id: 4, name: "Delicious Burger", category: "food", url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500" },
    { id: 5, name: "Forest Path", category: "nature", url: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500" },
    { id: 6, name: "Urban Street", category: "city", url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=500" },
    { id: 7, name: "Golden Retriever", category: "animals", url: "https://images.unsplash.com/photo-1633722715463-d30f4f325e24?w=500" },
    { id: 8, name: "Sushi Platter", category: "food", url: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=500" },
    { id: 9, name: "Ocean Waves", category: "nature", url: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=500" },
    { id: 10, name: "Night City", category: "city", url: "https://images.unsplash.com/photo-1514565131-fce0801e5785?w=500" },
    { id: 11, name: "Wild Lion", category: "animals", url: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=500" },
    { id: 12, name: "Pizza Slice", category: "food", url: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500" },
    { id: 13, name: "Sunset Beach", category: "nature", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=500" },
    { id: 14, name: "Bridge View", category: "city", url: "https://images.unsplash.com/photo-1496568816309-51d7c20e3b21?w=500" },
    { id: 15, name: "Colorful Parrot", category: "animals", url: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=500" },
    { id: 16, name: "Fresh Salad", category: "food", url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500" }
];

let uploadedImages = [];

let filteredImages = [...images];
let currentFilter = "all";
let currentSort = "default";
let currentImageIndex = 0;

const gallery = document.getElementById("gallery");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortSelect = document.getElementById("sortSelect");
const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalCategory = document.getElementById("modalCategory");
const closeBtn = document.querySelector(".close");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const downloadBtn = document.getElementById("downloadBtn");
const fileInput = document.getElementById("fileInput");
const effectButtons = document.querySelectorAll(".effect-btn");

function renderGallery() {
    gallery.innerHTML = "";
    
    if (filteredImages.length === 0) {
        gallery.innerHTML = '<p style="color: white; text-align: center; grid-column: 1/-1;">No images found</p>';
        return;
    }

    filteredImages.forEach((image, index) => {
        const item = document.createElement("div");
        item.className = "gallery-item";
        item.innerHTML = `
            <img src="${image.url}" alt="${image.name}">
            <div class="overlay">
                <h3>${image.name}</h3>
                <span class="category">${image.category}</span>
            </div>
        `;
        item.addEventListener("click", () => openModal(index));
        gallery.appendChild(item);
    });
}

function filterImages() {
    let result = [...images, ...uploadedImages];

    if (currentFilter !== "all") {
        result = result.filter(img => img.category === currentFilter);
    }

    const searchTerm = searchInput.value.toLowerCase();
    if (searchTerm) {
        result = result.filter(img => 
            img.name.toLowerCase().includes(searchTerm) || 
            img.category.toLowerCase().includes(searchTerm)
        );
    }

    if (currentSort === "name") {
        result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (currentSort === "category") {
        result.sort((a, b) => a.category.localeCompare(b.category));
    }

    filteredImages = result;
    renderGallery();
}

filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        filterImages();
    });
});

searchInput.addEventListener("input", filterImages);

sortSelect.addEventListener("change", (e) => {
    currentSort = e.target.value;
    filterImages();
});

function openModal(index) {
    currentImageIndex = index;
    const image = filteredImages[index];
    modal.style.display = "block";
    modalImg.src = image.url;
    modalImg.style.filter = "none";
    modalTitle.textContent = image.name;
    modalCategory.textContent = `Category: ${image.category}`;
    effectButtons.forEach(b => b.classList.remove("active"));
    effectButtons[0].classList.add("active");
    document.body.style.overflow = "hidden";
}

function closeModal() {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
}

closeBtn.addEventListener("click", closeModal);

modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

prevBtn.addEventListener("click", () => {
    currentImageIndex = (currentImageIndex - 1 + filteredImages.length) % filteredImages.length;
    openModal(currentImageIndex);
});

nextBtn.addEventListener("click", () => {
    currentImageIndex = (currentImageIndex + 1) % filteredImages.length;
    openModal(currentImageIndex);
});

downloadBtn.addEventListener("click", () => {
    const image = filteredImages[currentImageIndex];
    const link = document.createElement("a");
    link.href = image.url;
    link.download = `${image.name}.jpg`;
    link.target = "_blank";
    link.click();
});

fileInput.addEventListener("change", (e) => {
    const files = e.target.files;
    Array.from(files).forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const newImage = {
                id: Date.now() + index,
                name: file.name.split('.')[0],
                category: "uploaded",
                url: event.target.result
            };
            uploadedImages.push(newImage);
            filterImages();
        };
        reader.readAsDataURL(file);
    });
});

effectButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        effectButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const filter = btn.dataset.filter;
        applyFilter(filter);
    });
});

function applyFilter(filter) {
    const filters = {
        none: "none",
        grayscale: "grayscale(100%)",
        sepia: "sepia(100%)",
        blur: "blur(3px)",
        brightness: "brightness(150%)",
        contrast: "contrast(150%)",
        saturate: "saturate(200%)",
        invert: "invert(100%)"
    };
    modalImg.style.filter = filters[filter];
}

document.addEventListener("keydown", (e) => {
    if (modal.style.display === "block") {
        if (e.key === "Escape") closeModal();
        if (e.key === "ArrowLeft") prevBtn.click();
        if (e.key === "ArrowRight") nextBtn.click();
    }
});

renderGallery();
