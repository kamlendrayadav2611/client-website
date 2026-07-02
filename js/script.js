/* ==================================================
   Clint Fasteners - Main JavaScript
   Handles navigation, animations, counters, filtering,
   form validation, and floating controls.
================================================== */

(function () {
    "use strict";

    const navbar = document.querySelector(".main-navbar");
    const backToTopButton = document.querySelector(".back-to-top");
    const revealElements = document.querySelectorAll(".reveal");
    const counters = document.querySelectorAll(".counter");
    const contactForms = document.querySelectorAll(".contact-form");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const productCards = document.querySelectorAll(".product-card");

    let countersStarted = false;

    function updateScrollState() {
        const hasScrolled = window.scrollY > 80;

        if (navbar) {
            navbar.classList.toggle("is-scrolled", hasScrolled);
        }

        if (backToTopButton) {
            backToTopButton.classList.toggle("show", window.scrollY > 420);
        }
    }

    function revealOnScroll() {
        if (!revealElements.length) {
            return;
        }

        const windowHeight = window.innerHeight;

        revealElements.forEach((element) => {
            const elementTop = element.getBoundingClientRect().top;
            const revealPoint = 110;

            if (elementTop < windowHeight - revealPoint) {
                element.classList.add("active");
            }
        });
    }

    function animateCounter(counter) {
        const target = Number(counter.dataset.target || 0);
        const duration = 1800;
        const startTime = performance.now();

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easedProgress = 1 - Math.pow(1 - progress, 3);
            const currentValue = Math.floor(easedProgress * target);

            counter.textContent = currentValue.toLocaleString("en-IN");

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                counter.textContent = target.toLocaleString("en-IN");
            }
        }

        requestAnimationFrame(update);
    }

    function startCountersWhenVisible() {
        if (countersStarted || !counters.length) {
            return;
        }

        const firstCounter = counters[0];
        const counterTop = firstCounter.getBoundingClientRect().top;

        if (counterTop < window.innerHeight - 90) {
            countersStarted = true;
            counters.forEach(animateCounter);
        }
    }

    function closeMobileMenuOnLinkClick() {
        const navLinks = document.querySelectorAll(".navbar-collapse .nav-link, .navbar-collapse .btn");
        const navbarCollapse = document.querySelector(".navbar-collapse");

        if (!navbarCollapse || typeof bootstrap === "undefined") {
            return;
        }

        navLinks.forEach((link) => {
            link.addEventListener("click", () => {
                if (navbarCollapse.classList.contains("show")) {
                    const collapseInstance = bootstrap.Collapse.getOrCreateInstance(navbarCollapse);
                    collapseInstance.hide();
                }
            });
        });
    }

    function initSmoothAnchors() {
        const anchorLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');

        anchorLinks.forEach((link) => {
            link.addEventListener("click", (event) => {
                const targetId = link.getAttribute("href");
                const targetElement = document.querySelector(targetId);

                if (!targetElement) {
                    return;
                }

                event.preventDefault();
                targetElement.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            });
        });
    }

    function initBackToTop() {
        if (!backToTopButton) {
            return;
        }

        backToTopButton.addEventListener("click", () => {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    function initProductFiltering() {
        if (!filterButtons.length || !productCards.length) {
            return;
        }

        filterButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const selectedCategory = button.dataset.filter || "all";

                filterButtons.forEach((filterButton) => filterButton.classList.remove("active"));
                button.classList.add("active");

                productCards.forEach((card) => {
                    const cardCategory = card.dataset.category || "";
                    const shouldShow = selectedCategory === "all" || cardCategory === selectedCategory;
                    const column = card.closest("[class*='col-']") || card;

                    column.classList.toggle("d-none", !shouldShow);
                    card.classList.toggle("is-hidden", !shouldShow);
                });
            });
        });
    }

    function setActiveNavLink() {
        const currentPage = window.location.pathname.split("/").pop() || "index.html";
        const navLinks = document.querySelectorAll(".main-navbar .nav-link");

        navLinks.forEach((link) => {
            const linkPage = link.getAttribute("href");

            if (!linkPage || linkPage.startsWith("#")) {
                return;
            }

            link.classList.toggle("active", linkPage === currentPage);
        });
    }

    function validateContactForm(form) {
        const fields = form.querySelectorAll("input, select, textarea");
        let isValid = true;

        fields.forEach((field) => {
            if (!field.hasAttribute("required")) {
                field.classList.remove("is-invalid");
                return;
            }

            const value = field.value.trim();
            const isEmail = field.type === "email";
            const emailIsValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
            const fieldIsValid = value.length > 0 && (!isEmail || emailIsValid);

            field.classList.toggle("is-invalid", !fieldIsValid);

            if (!fieldIsValid) {
                isValid = false;
            }
        });

        return isValid;
    }

    function initContactForms() {
        if (!contactForms.length) {
            return;
        }

        contactForms.forEach((form) => {
            form.addEventListener("submit", (event) => {
                event.preventDefault();

                if (!validateContactForm(form)) {
                    const firstInvalidField = form.querySelector(".is-invalid");

                    if (firstInvalidField) {
                        firstInvalidField.focus();
                    }

                    return;
                }

                const submitButton = form.querySelector("button[type='submit']");
                const originalText = submitButton ? submitButton.textContent : "";

                if (submitButton) {
                    submitButton.disabled = true;
                    submitButton.textContent = "Enquiry Sent";
                }

                form.reset();
                form.querySelectorAll(".is-invalid").forEach((field) => field.classList.remove("is-invalid"));

                setTimeout(() => {
                    if (submitButton) {
                        submitButton.disabled = false;
                        submitButton.textContent = originalText;
                    }
                }, 2600);
            });

            form.querySelectorAll("input, select, textarea").forEach((field) => {
                field.addEventListener("input", () => {
                    if (field.classList.contains("is-invalid")) {
                        validateContactForm(form);
                    }
                });
            });
        });
    }

    function initLazyImageFallbacks() {
        const images = document.querySelectorAll("img");

        images.forEach((image) => {
            image.loading = image.loading || "lazy";

            image.addEventListener("error", () => {
                image.src = "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80";
            }, { once: true });
        });
    }

    function handleScroll() {
        updateScrollState();
        revealOnScroll();
        startCountersWhenVisible();
    }

    document.addEventListener("DOMContentLoaded", () => {
        setActiveNavLink();
        closeMobileMenuOnLinkClick();
        initSmoothAnchors();
        initBackToTop();
        initProductFiltering();
        initContactForms();
        initLazyImageFallbacks();
        handleScroll();
    });

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", revealOnScroll);
}());
