document.addEventListener('DOMContentLoaded', () => {
    // === Navbar Scroll Effect ===
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // === Mobile Menu Toggle ===
    const hamburger = document.querySelector(".hamburger");
    const navMenu = document.querySelector(".nav-menu");

    hamburger.addEventListener("click", mobileMenu);

    function mobileMenu() {
        hamburger.classList.toggle("active");
        navMenu.classList.toggle("active");
    }

    // Close mobile menu when clicking a link
    const navLink = document.querySelectorAll(".nav-link");

    navLink.forEach(n => n.addEventListener("click", closeMenu));

    function closeMenu() {
        hamburger.classList.remove("active");
        navMenu.classList.remove("active");
    }

    // === Active Link Switching on Scroll ===
    const sections = document.querySelectorAll('section[id]');

    function scrollActive() {
        const scrollY = window.pageYOffset;

        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 100;
            const sectionId = current.getAttribute('id');
            const link = document.querySelector(`.nav-menu a[href*=${sectionId}]`);

            if (link) {
                if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                    link.classList.add('active');
                } else {
                    link.classList.remove('active');
                }
            }
        });
    }

    window.addEventListener('scroll', scrollActive);

    // === Scroll Animations (Intersection Observer) ===
    const fadeElements = document.querySelectorAll('.fade-up');

    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Stop observing once visible
            }
        });
    }, observerOptions);

    fadeElements.forEach(el => {
        observer.observe(el);
    });

    // === Supabase Configuration ===
    // REMPLACEZ CES VALEURS PAR CELLES DE VOTRE PROJET SUPABASE
    const SUPABASE_URL = 'https://gwyqbimrqpfxlnxslhsn.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd3eXFiaW1ycXBmeGxueHNsaHNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA3ODIxMjYsImV4cCI6MjA5NjM1ODEyNn0.0clv6duxA4owPEvvaz86HggUWlfQj_DHIXO3GSLiuUw';
    
    let supabaseClient = null;
    if (window.supabase && SUPABASE_URL.startsWith('http')) {
        try {
            supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        } catch (e) {
            console.error("Erreur d'initialisation Supabase:", e);
        }
    }

    // === Dynamic Properties Loading ===
    const propertiesContainer = document.getElementById('dynamic-properties');
    if (propertiesContainer) {
        if (!supabaseClient || SUPABASE_URL === 'VOTRE_URL_SUPABASE') {
            propertiesContainer.innerHTML = '<p style="text-align:center; width:100%; color:var(--text-muted); grid-column: 1 / -1; padding: 2rem;">Veuillez configurer vos clés Supabase dans le fichier <strong>js/main.js</strong> pour voir les propriétés.</p>';
        } else {
            supabaseClient
                .from('properties')
                .select('*')
                .then(({ data, error }) => {
                    if (error) throw error;
                    
                    propertiesContainer.innerHTML = ''; // Clear loading spinner
                    
                    if (!data || data.length === 0) {
                        propertiesContainer.innerHTML = '<p style="text-align:center; width:100%; grid-column: 1 / -1;">Aucune propriété trouvée. Avez-vous importé le fichier CSV dans Supabase ?</p>';
                        return;
                    }
                    
                    data.forEach((property, index) => {
                        // Choose an image based on type
                        let imgSrc = 'assets/img/hero.png';
                        let imgAlt = property.type;
                        
                        if (property.type && property.type.toLowerCase() === 'ferme') {
                            imgSrc = 'assets/img/farm.png';
                        } else if (property.type && property.type.toLowerCase() === 'industriel') {
                            imgSrc = 'assets/img/industrial.png';
                        }
                        
                        // Delay animation for visual effect
                        const delayClass = index % 3 === 0 ? '' : (index % 3 === 1 ? 'delay-1' : 'delay-2');
                        
                        // Format price
                        const formattedPrice = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(property.prix || 0);
                        
                        // Build Features
                        let featuresHTML = '';
                        if (property.chambres) {
                            featuresHTML += `<div class="feature"><i class="ph ph-bed"></i> ${property.chambres} Ch.</div>`;
                        }
                        if (property.taille) {
                            featuresHTML += `<div class="feature"><i class="ph ph-square-half"></i> ${property.taille}</div>`;
                        }
                        if (property.type && property.type.toLowerCase() === 'maison' && property.salles_de_bain) {
                            featuresHTML += `<div class="feature"><i class="ph ph-drop"></i> ${property.salles_de_bain} SdB</div>`;
                        } else if (property.type && property.type.toLowerCase() === 'ferme') {
                             featuresHTML += `<div class="feature"><i class="ph ph-tree"></i> Nature</div>`;
                        } else if (property.type && property.type.toLowerCase() === 'industriel') {
                             featuresHTML += `<div class="feature"><i class="ph ph-building"></i> Pro</div>`;
                        }

                        // Badge
                        let badgeHTML = '';
                        if (property.statut === 'Nouveau' || property.statut === 'Disponible') {
                             badgeHTML = `<div class="property-badge">${property.statut}</div>`;
                        } else if (property.statut === 'Sous Contrat') {
                             badgeHTML = `<div class="property-badge" style="background-color: var(--text-muted); color: white;">Sous Contrat</div>`;
                        }
                        
                        const cardHTML = `
                            <article class="property-card fade-up ${delayClass}">
                                <div class="property-image-wrapper">
                                    <img src="${imgSrc}" alt="${imgAlt}" class="property-image">
                                    ${badgeHTML}
                                    <div class="property-price">${formattedPrice}</div>
                                </div>
                                <div class="property-content">
                                    <h3 class="property-title">${property.type || 'Propriété'} - ${property.emplacement || 'Lieu'}</h3>
                                    <p class="property-location"><i class="ph ph-map-pin"></i> ${property.adresse || ''}</p>
                                    <p style="font-size: 0.9rem; margin-bottom: 1rem; color: var(--text-muted);">${property.description || ''}</p>
                                    <div class="property-features">
                                        ${featuresHTML}
                                    </div>
                                    <a href="#contact" class="btn btn-block btn-secondary">Demander une visite</a>
                                </div>
                            </article>
                        `;
                        
                        propertiesContainer.innerHTML += cardHTML;
                    });

                    // Observe new elements for scroll animation
                    const newFadeElements = propertiesContainer.querySelectorAll('.fade-up');
                    newFadeElements.forEach(el => observer.observe(el));
                })
                .catch(error => {
                    propertiesContainer.innerHTML = '<p style="text-align:center; width:100%; color:red; grid-column: 1 / -1;">Erreur de connexion à Supabase.</p>';
                    console.error("Error fetching properties from Supabase:", error);
                });
        }
    }

    // === Form Handling ===
    const searchForm = document.getElementById('searchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = searchForm.querySelector('button');
            const originalText = btn.innerHTML;
            
            btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Recherche...';
            btn.disabled = true;

            // Simulate API call
            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.disabled = false;
                alert("Nous recherchons les biens correspondants dans notre base de données privée. Un conseiller vous contactera sous peu.");
            }, 1500);
        });
    }

    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('formStatus');
    
    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button');
            const originalText = btn.innerText;
            
            btn.innerText = 'Envoi en cours...';
            btn.disabled = true;

            // Simulate API call / Form submission
            setTimeout(() => {
                btn.innerText = originalText;
                btn.disabled = false;
                formStatus.className = 'form-status success';
                formStatus.innerText = 'Message envoyé avec succès. Nous vous contacterons très vite.';
                contactForm.reset();
                
                setTimeout(() => {
                    formStatus.innerText = '';
                    formStatus.className = 'form-status';
                }, 5000);
            }, 1500);
        });
    }
});
