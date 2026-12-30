import { photo } from "./media.js";
import { categorizedGallery } from "./gallery.js";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
window.AOS?.init({
        duration: 900,
        once: true,
      });

      const menuBtn = document.getElementById("menuBtn");
      const mainNav = document.getElementById("mainNav");

function toggleMenu(open) {
  mainNav.classList.toggle("show", open);
  menuBtn.classList.toggle("active", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
window.matchMedia("(max-width: 1100px)").addEventListener("change", () => {
  toggleMenu(false);
  headerEl.classList.toggle("scrolled", window.innerWidth > 1100 && window.scrollY > 50);
});
menuBtn.addEventListener("click", () => toggleMenu(!mainNav.classList.contains("show")));
document.addEventListener("click", e => {
  if (!menuBtn.contains(e.target)) toggleMenu(false);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && mainNav.classList.contains("show")) {
    toggleMenu(false);
    menuBtn.focus();
  }
});
      const counters = document.querySelectorAll(".counter");
      let countersStarted = false;

      function startCounters() {
        if (countersStarted) return;
        countersStarted = true;

        counters.forEach((counter) => {
          const target = +counter.dataset.target;
          let current = 0;
          const increment = Math.ceil(target / 60);

          const updateCounter = () => {
            current += increment;

            if (current >= target) {
              counter.textContent = target;
            } else {
              counter.textContent = current;
              requestAnimationFrame(updateCounter);
            }
          };

          updateCounter();
        });
      }

      const statsSection = document.querySelector(".stats");

      if (statsSection && counters.length > 0) {
        const statsObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                startCounters();
              }
            });
          },
          { threshold: 0.3 },
        );

        statsObserver.observe(statsSection);
      }


      const galleryItems = document.querySelectorAll(".gallery-item");
      const lightbox = document.getElementById("lightbox");
      const lightboxImg = document.getElementById("lightboxImg");
      const lightboxClose = document.getElementById("lightboxClose");

      galleryItems.forEach((item, index) => {
        item.addEventListener("click", () => {
          const allGalleryPaths = Array.from(galleryItems).map((el) => el.getAttribute("data-image"));
          if (typeof window.openLightboxGalleryGlobal === "function") {
            window.openLightboxGalleryGlobal(allGalleryPaths, index);
          } else {
            const image = item.getAttribute("data-image");
            lightboxImg.src = image;
            lightbox.classList.add("show");
          }
        });
      });

      lightboxClose.addEventListener("click", () => {
        lightbox.classList.remove("show");
      });

      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
          lightbox.classList.remove("show");
        }
      });

      document.querySelectorAll("[data-service]").forEach(link => {
        link.addEventListener("click", () => {
          document.getElementById("servicio").value = link.dataset.service;
        });
      });

      const faqItems = document.querySelectorAll(".faq-item");

      faqItems.forEach((item) => {
        const question = item.querySelector(".faq-question");
        question.setAttribute("aria-expanded", String(item.classList.contains("active")));
        question.addEventListener("click", () => {
          faqItems.forEach((otherItem) => {
            if (otherItem !== item) {
              otherItem.classList.remove("active");
              otherItem.querySelector("button").setAttribute("aria-expanded", "false");
            }
          });
          question.setAttribute("aria-expanded", String(item.classList.toggle("active")));
        });
      });

const whatsapp = document.querySelector(".btn-whatsapp");
const heroActions = document.querySelector(".hero-actions");
new IntersectionObserver(([entry]) => {
  whatsapp.classList.toggle("near-actions", entry.isIntersecting);
}, { rootMargin: "0px 0px 12px 0px" }).observe(heroActions);

      const btnTop = document.getElementById("btnTop");

      window.addEventListener("scroll", () => {
        if (window.scrollY > 450) {
          btnTop.classList.add("show");
        } else {
          btnTop.classList.remove("show");
        }
      });

      btnTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });

      const contactForm = document.getElementById("contactForm");
      const submitBtn = document.getElementById("submitBtn");
      const formMessage = document.getElementById("formMessage");
      const toastContainer = document.getElementById("toastContainer");

      function setButtonLoading(isLoading) {
        submitBtn.disabled = isLoading;
        submitBtn.classList.toggle("loading", isLoading);
      }

      function showFormMessage(type, text) {
        const icon =
          type === "success" ? "fa-circle-check" : "fa-circle-exclamation";

        formMessage.className = `form-message ${type} show`;
        formMessage.innerHTML = `
    <i class="fas ${icon}"></i>
    <span>${text}</span>
  `;
      }

      function clearFormMessage() {
        formMessage.className = "form-message";
        formMessage.innerHTML = "";
      }

      function showToast(type, title, text) {
        if (!toastContainer) return;

        const icon =
          type === "success" ? "fa-circle-check" : "fa-circle-exclamation";

        const toast = document.createElement("div");
        toast.className = `toast ${type}`;
        toast.innerHTML = `
    <div class="toast-icon">
      <i class="fas ${icon}"></i>
    </div>
    <div class="toast-text">
      <strong>${title}</strong>
      <span>${text}</span>
    </div>
  `;

        toastContainer.appendChild(toast);

        requestAnimationFrame(() => {
          toast.classList.add("show");
        });

        setTimeout(() => {
          toast.classList.remove("show");
          setTimeout(() => toast.remove(), 350);
        }, 3800);
      }

      contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nombre = document.getElementById("nombre").value.trim();
        const telefono = document.getElementById("telefono").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const servicio = document.getElementById("servicio").value.trim();
        const mensaje = document.getElementById("mensaje").value.trim();

        clearFormMessage();

        if (!nombre || !telefono || !servicio || !mensaje) {
          showFormMessage(
            "error",
            "Por favor completa los campos obligatorios.",
          );
          showToast(
            "error",
            "Faltan datos",
            "Completa los campos requeridos antes de enviar.",
          );
          return;
        }

        try {
          setButtonLoading(true);

          // Construir el mensaje de WhatsApp
          let textoMensaje = `¡Hola! Me gustaría solicitar información.\n\n`;
          textoMensaje += `*Nombre:* ${nombre}\n`;
          if (correo) textoMensaje += `*Correo:* ${correo}\n`;
          textoMensaje += `*Teléfono:* ${telefono}\n`;
          textoMensaje += `*Servicio:* ${servicio}\n\n`;
          textoMensaje += `*Detalles:* ${mensaje}`;

          // Número de teléfono del Vivero (sin el +, solo los números)
          const numeroWhatsApp = "529842342665";

          // Crear la URL
          const url = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(textoMensaje)}`;

          // Abrir WhatsApp en una nueva pestaña
          // Añadimos un pequeño retraso solo para que la animación de carga se note
          setTimeout(() => {
            window.open(url, "_blank");

            showFormMessage(
              "success",
              "¡Casi listo! Se está abriendo WhatsApp para enviar tu mensaje.",
            );

            showToast(
              "success",
              "Abriendo WhatsApp...",
              "Completa el envío en la aplicación.",
            );

            contactForm.reset();
            setButtonLoading(false);
          }, 800);
        } catch (error) {
          console.error("Error:", error);
          showFormMessage("error", "Hubo un error al preparar el mensaje.");
          setButtonLoading(false);
        }
      });




      document.addEventListener("DOMContentLoaded", () => {
        const carouselsContainer = document.getElementById(
          "gallery-carousels-container",
        );
        let currentLightboxArray = [];
        let currentLightboxIndex = 0;
        const customLightboxImg = document.getElementById("lightboxImg");

        function openLightboxGallery(imgArray, index) {
          currentLightboxArray = imgArray;
          currentLightboxIndex = index;
          updateLightboxImage();
          document.getElementById("lightbox").classList.add("show");
        }
        window.openLightboxGalleryGlobal = openLightboxGallery;

        function updateLightboxImage() {
          if (!currentLightboxArray.length) return;
          customLightboxImg.src = currentLightboxArray[currentLightboxIndex];
        }

        document
          .getElementById("lightboxNext")
          .addEventListener("click", (e) => {
            e.stopPropagation();
            if (currentLightboxArray.length === 0) return;
            currentLightboxIndex =
              (currentLightboxIndex + 1) % currentLightboxArray.length;
            updateLightboxImage();
          });

        document
          .getElementById("lightboxPrev")
          .addEventListener("click", (e) => {
            e.stopPropagation();
            if (currentLightboxArray.length === 0) return;
            currentLightboxIndex =
              (currentLightboxIndex - 1 + currentLightboxArray.length) %
              currentLightboxArray.length;
            updateLightboxImage();
          });

        let touchstartX = 0;
        let touchendX = 0;
        const mainLightboxEl = document.getElementById("lightbox");

        mainLightboxEl.addEventListener(
          "touchstart",
          (e) => {
            touchstartX = e.changedTouches[0].screenX;
          },
          { passive: true },
        );

        mainLightboxEl.addEventListener(
          "touchend",
          (e) => {
            touchendX = e.changedTouches[0].screenX;
            const swipeThreshold = 50;
            if (touchendX < touchstartX - swipeThreshold) {
              document.getElementById("lightboxNext").click();
            }
            if (touchendX > touchstartX + swipeThreshold) {
              document.getElementById("lightboxPrev").click();
            }
          },
          { passive: true },
        );

        document.addEventListener("keydown", (e) => {
          if (!mainLightboxEl.classList.contains("show")) return;
          if (e.key === "ArrowRight") {
            document.getElementById("lightboxNext").click();
          } else if (e.key === "ArrowLeft") {
            document.getElementById("lightboxPrev").click();
          } else if (e.key === "Escape") {
            document.getElementById("lightboxClose").click();
          }
        });

        if (carouselsContainer) {
          categorizedGallery.forEach((cat) => {
            if (!cat.images || cat.images.length === 0) return;

            const wrapper = document.createElement("div");
            wrapper.className = "carousel-wrapper";
            wrapper.setAttribute("data-aos", "fade-up");

            const h3 = document.createElement("h3");
            h3.textContent = cat.title.slice(cat.title.indexOf(" ") + 1);

            const carousel = document.createElement("div");
            carousel.className = "horizontal-carousel";

            const fullPaths = cat.images.map((img) => photo(`${cat.basePath}${img.file}`));

            cat.images.forEach((imgObj, index) => {
              const item = document.createElement("div");
              item.className = "carousel-item";
              item.innerHTML = `
                <img src="${fullPaths[index]}" alt="${imgObj.name}" loading="lazy">
                <div class="carousel-item-caption"><span>${imgObj.name}</span></div>
              `;

              item.addEventListener("click", () => {
                openLightboxGallery(fullPaths, index);
              });

              carousel.appendChild(item);
            });

            wrapper.appendChild(h3);
            wrapper.appendChild(carousel);

            const btnPrev = document.createElement("button");
            btnPrev.className = "carousel-nav-btn prev";
            btnPrev.innerHTML = '<i class="fas fa-chevron-left"></i>';
            btnPrev.setAttribute("aria-label", "Anterior");

            const btnNext = document.createElement("button");
            btnNext.className = "carousel-nav-btn next";
            btnNext.innerHTML = '<i class="fas fa-chevron-right"></i>';
            btnNext.setAttribute("aria-label", "Siguiente");

            btnPrev.addEventListener("click", () => {
              carousel.scrollBy({ left: -380, behavior: "smooth" });
            });

            btnNext.addEventListener("click", () => {
              const maxScroll = carousel.scrollWidth - carousel.clientWidth;
              if (carousel.scrollLeft >= maxScroll - 10) {
                carousel.scrollTo({ left: 0, behavior: "smooth" });
              } else {
                carousel.scrollBy({ left: 380, behavior: "smooth" });
              }
            });

            wrapper.appendChild(btnPrev);
            wrapper.appendChild(btnNext);
            carouselsContainer.appendChild(wrapper);

            let isHovered = false;
            carousel.addEventListener("mouseenter", () => (isHovered = true));
            carousel.addEventListener("mouseleave", () => (isHovered = false));
            carousel.addEventListener("touchstart", () => (isHovered = true), {
              passive: true,
            });
            carousel.addEventListener(
              "touchend",
              () => {
                setTimeout(() => (isHovered = false), 2000);
              },
              { passive: true },
            );

            setInterval(() => {
              if (isHovered || reducedMotion.matches || document.hidden) return;
              const bounds = carousel.getBoundingClientRect();
              if (bounds.bottom < 0 || bounds.top > innerHeight) return;
              const maxScroll = carousel.scrollWidth - carousel.clientWidth;
              if (maxScroll <= 0) return;

              if (carousel.scrollLeft >= maxScroll - 10) {
                carousel.scrollTo({ left: 0, behavior: "smooth" });
              } else {
                carousel.scrollBy({ left: 380, behavior: "smooth" });
              }
            }, 3500);
          });
        }

      });


const headerEl = document.querySelector("header");
      window.addEventListener("scroll", () => {
        const scrolly = window.scrollY;
        // Header (only for non-mobile where header starts transparent)
        if (window.innerWidth > 1100) {
          if (scrolly > 50) {
            headerEl.classList.add("scrolled");
          } else {
            headerEl.classList.remove("scrolled");
          }
        }
      });

      window.addEventListener("load", () => {
        // Ensure header updates correctly on load if we scrolled down and refreshed
        if (window.scrollY > 50 && window.innerWidth > 1100) {
          headerEl.classList.add("scrolled");
        }
      });