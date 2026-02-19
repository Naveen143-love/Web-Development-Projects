function toggleMode(){

document.body.classList.toggle("light-mode");

}

// animation on scroll

window.addEventListener("scroll", function(){

let elements = document.querySelectorAll(".card");

elements.forEach(function(el){

let position = el.getBoundingClientRect().top;

if(position < window.innerHeight){

el.style.opacity = 1;
el.style.transform = "translateY(0)";

}

});

});
