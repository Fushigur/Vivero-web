AOS.init({
        duration: 900,
        once: true,
      });

      const menuBtn = document.getElementById("menuBtn");
      const mainNav = document.getElementById("mainNav");

      menuBtn.addEventListener("click", () => {
        mainNav.classList.toggle("show");
        menuBtn.classList.toggle("active");
      });

      document.querySelectorAll("nav a").forEach((link) => {
        link.addEventListener("click", () => {
          mainNav.classList.remove("show");
          menuBtn.classList.remove("active");
        });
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

      const faqItems = document.querySelectorAll(".faq-item");

      faqItems.forEach((item) => {
        const question = item.querySelector(".faq-question");
        question.addEventListener("click", () => {
          faqItems.forEach((otherItem) => {
            if (otherItem !== item) {
              otherItem.classList.remove("active");
            }
          });
          item.classList.toggle("active");
        });
      });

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

// --- NEXT SCRIPT BLOCK --- 

const categorizedGallery = [
  {
    title: "🌿 Plantas de Interior y Colección",
    basePath: "./Vivero Ejido Photos/",
    images: [
      { file: "Nuevas fotos/Ficus lyrata hoja de violin.jpg", name: "Ficus Lyrata (Hoja de Violín)" },
      { file: "Nuevas fotos/Zamioculca o planta ZZ.jpg", name: "Zamioculca (Planta ZZ)" },
      { file: "Nuevas fotos/Ficus elastica variegado arbol de hule.jpg", name: "Ficus Elástica Variegado" },
      { file: "Monstera en maceta.jpeg", name: "Monstera Deliciosa en Maceta" },
      { file: "Nuevas fotos/Monstera adansonii o mascara de mono.jpg", name: "Monstera Adansonii / Máscara de Mono" },
      { file: "Filodendeo princess.jpeg", name: "Filodendro Pink Princess" },
      { file: "Filodendeo white princess.jpeg", name: "Filodendro White Princess" },
      { file: "Filodendeo brasil.jpeg", name: "Filodendro Brasil" },
      { file: "Nuevas fotos/Filodendro rojo imperial.jpg", name: "Filodendro Rojo Imperial" },
      { file: "Nuevas fotos/Filodendro verde imperial.jpg", name: "Filodendro Verde Imperial" },
      { file: "Nuevas fotos/Filodendro xanadu en maceta 1.jpg", name: "Filodendro Xanadú en Maceta" },
      { file: "Costilla de adan o adonsai.jpeg", name: "Monstera Adansonii" },
      { file: "Nuevas fotos/Aglonema rosa en maceta.jpg", name: "Aglonema Rosa en Maceta" },
      { file: "Aglonema roja.jpeg", name: "Aglonema Roja Siam" },
      { file: "Aglonemas.jpeg", name: "Aglonemas Variadas" },
      { file: "Nuevas fotos/Croto petra en maceta.jpg", name: "Croto Petra Tropical" },
      { file: "Nuevas fotos/Diefenbaquia o amoena.jpg", name: "Diefenbaquia Amoena" },
      { file: "Nuevas fotos/Caladium bicolor rosa.jpg", name: "Caladium Bicolor Rosa" },
      { file: "Caladium.jpeg", name: "Caladium Bicolor" },
      { file: "Cuernos de alce.jpeg", name: "Helecho Cuerno de Alce" },
      { file: "Despeinada pata de elefante.jpeg", name: "Pata de Elefante (Beaucarnea)" },
      { file: "Nuevas fotos/Bambu de la suerte decorativo.jpg", name: "Bambú de la Suerte Decorativo" },
      { file: "Nuevas fotos/Photos marble queen blanco.jpg", name: "Pothos Marble Queen Blanco" },
      { file: "Nuevas fotos/Photos frondoso en maceta colgante.jpg", name: "Pothos Frondoso Colgante" },
      { file: "Photos variegado.jpeg", name: "Teléfono / Pothos Variegado" },
      { file: "Dracena marginata.jpeg", name: "Drácena Marginata" },
      { file: "Dracena reflexa.jpeg", name: "Drácena Reflexa Pleomele" },
      { file: "Dracena roja.jpeg", name: "Drácena Roja" },
      { file: "Nuevas fotos/Dracena limon.jpg", name: "Drácena Limón" },
      { file: "Palo de brasil.jpeg", name: "Palo de Brasil" },
      { file: "Lengua de vaca variegada.jpeg", name: "Sansevieria Variegada" },
      { file: "Lengua de vaca, espada o suedra.jpeg", name: "Sansevieria Espada de San Jorge" },
      { file: "Hoja de sandia.jpeg", name: "Peperomia Sandía" },
      { file: "Hoja elegante.jpeg", name: "Alocasia Hoja Elegante" },
      { file: "Nuevas fotos/Pedilanthus o planta zigzag variegada.jpg", name: "Planta Zigzag Variegada" },
      { file: "Nuevas fotos/Aralia conchita variegada.jpg", name: "Aralia Conchita Variegada" }
    ]
  },
  {
    title: "🌸 Flores, Bonsáis y Plantas de Sol",
    basePath: "./Vivero Ejido Photos/",
    images: [
      { file: "Nuevas fotos/Bonsai arbol de la abundancia decorado.jpg", name: "Bonsái Árbol de la Abundancia" },
      { file: "Bonsai de Bugambilias.jpeg", name: "Bonsái de Bugambilia Floral" },
      { file: "Nuevas fotos/Bugambilia fiusha en maceta tejida.jpg", name: "Bugambilia Fiusha Tejida" },
      { file: "Nuevas fotos/Bugambilia fiusha en pedestal.jpg", name: "Bugambilia Fiusha en Pedestal" },
      { file: "Bungambilias sorpresa.jpeg", name: "Bugambilias Multicolor" },
      { file: "Ademius o flor del desierto.jpeg", name: "Flor del Desierto (Adenium)" },
      { file: "Nuevas fotos/Coleccion de coronas de cristo y adenium.jpg", name: "Coronas de Cristo & Adenium" },
      { file: "Corona de cristo sin espinal.jpeg", name: "Corona de Cristo Sin Espinas" },
      { file: "Flor de mayo.jpeg", name: "Flor de Mayo (Plumeria)" },
      { file: "Flor de novia.jpeg", name: "Flor de Novia" },
      { file: "Flor hawaiana.jpeg", name: "Hibisco / Flor Hawaiana" },
      { file: "Nuevas fotos/Lirio leopardo ledebouria.jpg", name: "Lirio Leopardo (Ledebouria)" },
      { file: "Lirio bola de fuego.jpeg", name: "Lirio Bola de Fuego" },
      { file: "Lirio de agua.jpeg", name: "Lirio Acuático" },
      { file: "Lirio persa.jpeg", name: "Lirio Persa" },
      { file: "Lirio piña.jpeg", name: "Lirio Piña" },
      { file: "Aldelfa fiusha.jpeg", name: "Adelfa Fiusha" },
      { file: "Adelfa fiusha enana.jpeg", name: "Adelfa Fiusha Enana" },
      { file: "Nuevas fotos/Cenizo de monterrey en bolsa.jpg", name: "Cenizo de Monterrey" },
      { file: "Cenizo.jpeg", name: "Cenizo en Flor" },
      { file: "Bicarias.jpeg", name: "Vincas / Bicarias" },
      { file: "Nuevas fotos/Rocio colgante aptenia.jpg", name: "Rocío Colgante (Aptenia)" },
      { file: "Mañanitas.jpeg", name: "Portulaca / Mañanitas" },
      { file: "Tabachin.jpeg", name: "Tabachín Enano" },
      { file: "Eliconia enana.jpeg", name: "Heliconia Enana" }
    ]
  },
  {
    title: "🌴 Palmas, Helechos y Follaje Tropical",
    basePath: "./Vivero Ejido Photos/",
    images: [
      { file: "Nuevas fotos/Palmas arecas en macetas sobre grava.jpg", name: "Palmas Arecas sobre Grava" },
      { file: "Nuevas fotos/Palmas arecas frondosas bajo malla.jpg", name: "Palmas Arecas bajo Malla" },
      { file: "Palma areca.jpeg", name: "Palma Areca Tropical" },
      { file: "Palma licuala.jpeg", name: "Palma Licuala Grandis" },
      { file: "Nuevas fotos/Palma rubelina fenix enana.jpg", name: "Palma Fénix Rubelina Enana" },
      { file: "Palma rubelina.jpeg", name: "Palma Fénix Rubelina" },
      { file: "Palma botella.jpeg", name: "Palma Botella" },
      { file: "Nuevas fotos/Palma camedor frondosa.jpg", name: "Palma Camedor Frondosa" },
      { file: "Nuevas fotos/Palma viajera juvenil.jpg", name: "Palma Viajera Juvenil" },
      { file: "Palma viajera.jpeg", name: "Palma del Viajero" },
      { file: "Palma Rafi.jpeg", name: "Palma Raphia" },
      { file: "Nuevas fotos/Cica revoluta enana.jpg", name: "Cica Revoluta Enana" },
      { file: "Sika reina.jpeg", name: "Cica Reina Imperial" },
      { file: "Nuevas fotos/Elecho espada o boston.jpg", name: "Helecho Espada / Boston" },
      { file: "Elecho boston.jpeg", name: "Helecho Boston" },
      { file: "Nuevas fotos/Elecho cilantro o culandrillo maceta.jpg", name: "Helecho Culantrillo en Maceta" },
      { file: "Elecho cilantro o culandrillo.jpeg", name: "Helecho Culantrillo" },
      { file: "Elecho peine.jpeg", name: "Helecho Peine" },
      { file: "Esplumagos.jpeg", name: "Espárrago Plumoso" },
      { file: "Nuevas fotos/Pino cipres y palma exterior.jpg", name: "Pino Ciprés & Palma" },
      { file: "Pino cipres.jpeg", name: "Pino Ciprés Limón" },
      { file: "Nuevas fotos/Pandano variegado en bolsa.jpg", name: "Pandano Variegado" }
    ]
  },
  {
    title: "🌵 Cáctus, Suculentas y Cítricos",
    basePath: "./Vivero Ejido Photos/",
    images: [
      { file: "Nuevas fotos/Mesa de exhibicion de suculentas vivero.jpg", name: "Mesa de Suculentas Vivero" },
      { file: "Nuevas fotos/Variedad de cactus pequenos y cactaceas.jpg", name: "Colección de Cáctus y Cactáceas" },
      { file: "Nuevas fotos/Haworthia cebra en maceta terracota.jpg", name: "Haworthia Cebra en Terracota" },
      { file: "Nuevas fotos/Cactus cola de rata en barda.jpg", name: "Cactus Cola de Rata" },
      { file: "Nuevas fotos/Suculenta carnivora stapelia.jpg", name: "Suculenta Carnívora (Stapelia)" },
      { file: "Sulenta Carnivora.jpeg", name: "Planta Suculenta Exótica" },
      { file: "Suculenta viejito.jpeg", name: "Cactus Viejito" },
      { file: "Variedad de suculentas.jpeg", name: "Colección de Suculentas" },
      { file: "Nuevas fotos/Planta de cafe y suculenta monedita.jpg", name: "Planta de Café & Monedita" },
      { file: "Variedad de citricos 1.jpeg", name: "Árbol de Limón con Fruto" },
      { file: "Variedad de citricos 2.jpeg", name: "Naranjo Dulce Frutal" },
      { file: "Variedad de citricos 3.jpeg", name: "Árbol de Mandarina" },
      { file: "Variedad de citricos 4.jpeg", name: "Cítricos Listos para Sembrar" },
      { file: "Variedad de citricos 5.jpeg", name: "Limón Persa Seleccionado" }
    ]
  },
  {
    title: "🏡 Trabajos de Jardinería y Paisajismo Real",
    basePath: "./Vivero Ejido Photos/Trabajos de gardineria/",
    images: [
      { file: "Diseño de trabajos reales 1.jpeg", name: "Diseño con Rocallas y Suculentas" },
      { file: "Diseño de trabajos reales 2.jpeg", name: "Paisajismo Perimetral con Palmas" },
      { file: "Diseño de trabajos reales 3.jpeg", name: "Senderos y Jardineras Frontales" },
      { file: "Diseño de trabajos reales 4.jpeg", name: "Jardinería Moderna de Entrada" },
      { file: "Diseño de trabajos reales 5.jpeg", name: "Siembra y Renovación de Pasto" },
      { file: "Diseño de trabajos reales 6.jpeg", name: "Jardines Residenciales Armoniosos" },
      { file: "Diseño de trabajos reales 7.jpeg", name: "Composición de Follaje y Texturas" },
      { file: "Mantenimientos reales 1.jpeg", name: "Poda y Mantenimiento Periódico" }
    ]
  },
  {
    title: "📍 Nuestro Vivero e Instalaciones",
    basePath: "./Vivero Ejido Photos/",
    images: [
      { file: "Nuevas fotos/Vista general de vivero y plantas.jpg", name: "Vista General del Vivero" },
      { file: "Nuevas fotos/Camino central de vivero.jpg", name: "Camino Central del Vivero" },
      { file: "Nuevas fotos/Pasillo de vivero plantas de sombra.jpg", name: "Pasillo de Plantas de Sombra" },
      { file: "Nuevas fotos/Area exterior con malla sombra.jpg", name: "Área Exterior con Malla Sombra" },
      { file: "Nuevas fotos/Area de vivero con malla sombra 1.jpg", name: "Invernadero con Malla Sombra" },
      { file: "Nuevas fotos/Entrada vivero y bonsais.jpg", name: "Entrada al Vivero y Bonsáis" },
      { file: "Nuevas fotos/Exhibidor rustico de plantas vivero.jpg", name: "Exhibidor Rústico de Plantas" },
      { file: "Nuevas fotos/Exhibidor con chefleras y macetas decoradas.jpg", name: "Exhibidor con Macetas Decoradas" },
      { file: "Nuevas fotos/Tronco rustico exhibidor de vivero.jpg", name: "Tronco Rústico Exhibidor" },
      { file: "Nuevas fotos/Cama de vivero de photos y plantas verdes.jpg", name: "Camas de Cultivo y Follaje" },
      { file: "Nuevas fotos/Sendero de vivero con palma.jpg", name: "Sendero Botánico" }
    ]
  }
];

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
            h3.textContent = cat.title;

            const carousel = document.createElement("div");
            carousel.className = "horizontal-carousel";

            const fullPaths = cat.images.map((img) => `${cat.basePath}${img.file}`);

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
              if (isHovered) return;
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

        const catalogImages = document.querySelectorAll(
          ".catalog-grid .product-image img",
        );
        if (catalogImages.length > 0) {
          const catalogImgPaths = Array.from(catalogImages).map((img) =>
            img.getAttribute("src"),
          );
          catalogImages.forEach((img, idx) => {
            img.style.cursor = "zoom-in";
            img.addEventListener("click", () => {
              if (typeof openLightboxGallery === "function") {
                openLightboxGallery(catalogImgPaths, idx);
              }
            });
          });
        }
      });

// --- NEXT SCRIPT BLOCK --- 

// Parallax Effect & Header Scrolled
      const heroBg = document.querySelector(".hero-bg");
      const headerEl = document.querySelector("header");

      window.addEventListener("scroll", () => {
        let scrolly = window.scrollY;

        // Parallax Only in Hero context
        if (heroBg && scrolly < window.innerHeight) {
          heroBg.style.transform = `translateY(${scrolly * 0.4}px)`;
        }

        // Header (only for non-mobile where header starts transparent)
        if (window.innerWidth > 860) {
          if (scrolly > 50) {
            headerEl.classList.add("scrolled");
          } else {
            headerEl.classList.remove("scrolled");
          }
        }
      });

      // Hide preloader when everything is loaded
      window.addEventListener("load", () => {
        const preloader = document.getElementById("preloader");
        if (preloader) {
          preloader.classList.add("fade-out");
          setTimeout(() => preloader.remove(), 600); // Remove from DOM after fade
        }

        // Ensure header updates correctly on load if we scrolled down and refreshed
        if (window.scrollY > 50 && window.innerWidth > 860) {
          headerEl.classList.add("scrolled");
        }
      });