
document.addEventListener("DOMContentLoaded", () => {
    const hamburger = document.querySelector(".hamburger");
    const navMobile = document.querySelector(".nav-mobile");
    const body = document.body;

    if (!hamburger || !navMobile) return;

    hamburger.addEventListener("click", () => {
        const isOpen = hamburger.classList.toggle("active");
        navMobile.classList.toggle("active", isOpen);
        body.classList.toggle("nav-open", isOpen);
    });

    const navLinks = navMobile.querySelectorAll(".nav-btn");
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("active");
            navMobile.classList.remove("active");
            body.classList.remove("nav-open");
        });
    });

    document.addEventListener("click", (e) => {
        if (!e.target.closest(".hamburger") && !e.target.closest(".nav-mobile")) {
            hamburger.classList.remove("active");
            navMobile.classList.remove("active");
            body.classList.remove("nav-open");
        }
    });
});
