// Configuration
        const CONFIG = {
          SCROLL_THRESHOLD: 600,
          ANIMATION_DELAY: 100,
          PARALLAX_SPEED: 0.5
        };

        // Utility functions for error handling
        const safeQuerySelector = (selector) => {
          try {
            return document.querySelector(selector);
          } catch (error) {
            console.error(`Error selecting element: ${selector}`, error);
            return null;
          }
        };

        const safeQuerySelectorAll = (selector) => {
          try {
            return document.querySelectorAll(selector);
          } catch (error) {
            console.error(`Error selecting elements: ${selector}`, error);
            return [];
          }
        };

        const safeAddEventListener = (element, event, handler) => {
          if (element && typeof handler === 'function') {
            try {
              element.addEventListener(event, handler);
            } catch (error) {
              console.error(`Error adding event listener for ${event}`, error);
            }
          }
        };

        // DOM Elements with error handling
        const navbar = safeQuerySelector('#navbar');
        const mobileMenuBtn = safeQuerySelector('#mobile-menu-btn');
        const mobileMenu = safeQuerySelector('#mobile-menu');
        const backToTopBtn = safeQuerySelector('#back-to-top');
        const scrollProgress = safeQuerySelector('#scroll-progress');
        const parallaxBg = safeQuerySelector('#parallax-bg');
        const loadingOverlay = safeQuerySelector('#loading-overlay');

        // Page Loading
        safeAddEventListener(window, 'load', () => {
            setTimeout(() => {
                if (loadingOverlay) {
                    loadingOverlay.classList.add('hidden');
                }
            }, 500);
        });

        // Navigation functionality
        function initNavigation() {
            try {
                // Mobile menu toggle
                safeAddEventListener(mobileMenuBtn, 'click', () => {
                    if (mobileMenu && mobileMenuBtn) {
                        const isExpanded = mobileMenu.classList.contains('show');
                        
                        if (isExpanded) {
                            mobileMenu.classList.remove('show');
                            mobileMenuBtn.classList.remove('active');
                            mobileMenuBtn.setAttribute('aria-expanded', 'false');
                        } else {
                            mobileMenu.classList.add('show');
                            mobileMenuBtn.classList.add('active');
                            mobileMenuBtn.setAttribute('aria-expanded', 'true');
                        }
                    }
                });

                // Close mobile menu when clicking on links
                const mobileNavLinks = safeQuerySelectorAll('.mobile-nav-link');
                mobileNavLinks.forEach(link => {
                    safeAddEventListener(link, 'click', () => {
                        if (mobileMenu && mobileMenuBtn) {
                            mobileMenu.classList.remove('show');
                            mobileMenuBtn.classList.remove('active');
                            mobileMenuBtn.setAttribute('aria-expanded', 'false');
                        }
                    });
                });

                // Smooth scroll for anchor links
                const anchorLinks = safeQuerySelectorAll('a[href^="#"]');
                anchorLinks.forEach(link => {
                    safeAddEventListener(link, 'click', (e) => {
                        try {
                            e.preventDefault();
                            const targetId = link.getAttribute('href');
                            const target = safeQuerySelector(targetId);
                            
                            if (target) {
                                const offset = navbar ? navbar.offsetHeight + 20 : 80;
                                const targetPosition = target.offsetTop - offset;
                                
                                window.scrollTo({
                                    top: Math.max(0, targetPosition),
                                    behavior: 'smooth'
                                });
                            }
                        } catch (error) {
                            console.error('Error in smooth scroll:', error);
                        }
                    });
                });

                // Update active nav links on scroll
                const sections = safeQuerySelectorAll('section[id]');
                const navLinks = safeQuerySelectorAll('.nav-link, .mobile-nav-link');

                function updateActiveLink() {
                    try {
                        const scrollPos = window.scrollY + (navbar ? navbar.offsetHeight : 80) + 50;
                        
                        sections.forEach(section => {
                            const sectionTop = section.offsetTop;
                            const sectionHeight = section.offsetHeight;
                            const sectionId = section.getAttribute('id');
                            
                            if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
                                navLinks.forEach(link => {
                                    link.classList.remove('active');
                                    if (link.getAttribute('href') === `#${sectionId}`) {
                                        link.classList.add('active');
                                    }
                                });
                            }
                        });
                    } catch (error) {
                        console.error('Error updating active link:', error);
                    }
                }

                safeAddEventListener(window, 'scroll', updateActiveLink);
            } catch (error) {
                console.error('Error initializing navigation:', error);
            }
        }

        // Enhanced Scroll Effects with Parallax
        function initScrollEffects() {
            let lastScrollY = 0;
            let ticking = false;
            
            function updateScroll() {
                try {
                    const currentScrollY = Math.max(0, window.scrollY);
                    const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
                    const scrollPercent = documentHeight > 0 ? (currentScrollY / documentHeight) * 100 : 0;
                    
                    // Update scroll progress bar
                    if (scrollProgress) {
                        scrollProgress.style.width = Math.min(100, Math.max(0, scrollPercent)) + '%';
                    }
                    
                    // Navbar scroll effect
                    if (navbar) {
                        if (currentScrollY > 50) {
                            navbar.classList.add('scrolled');
                        } else {
                            navbar.classList.remove('scrolled');
                        }
                    }
                    
                    // Back to top button
                    if (backToTopBtn) {
                        if (currentScrollY > CONFIG.SCROLL_THRESHOLD) {
                            backToTopBtn.classList.add('show');
                        } else {
                            backToTopBtn.classList.remove('show');
                        }
                    }

                    // Parallax background effect
                    if (parallaxBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        const parallaxOffset = currentScrollY * CONFIG.PARALLAX_SPEED;
                        parallaxBg.style.transform = `translate3d(0, ${parallaxOffset}px, 0)`;
                    }
                    
                    lastScrollY = currentScrollY;
                    ticking = false;
                } catch (error) {
                    console.error('Error in scroll update:', error);
                    ticking = false;
                }
            }
            
            function requestTick() {
                if (!ticking) {
                    requestAnimationFrame(updateScroll);
                    ticking = true;
                }
            }
            
            safeAddEventListener(window, 'scroll', requestTick);
            
            // Back to top functionality
            safeAddEventListener(backToTopBtn, 'click', () => {
                window.scrollTo({
                    top: 0,
                    behavior: 'smooth'
                });
            });
        }

        // Enhanced Intersection Observer for animations
        function initAnimations() {
            try {
                const observerOptions = {
                    threshold: 0.1,
                    rootMargin: '0px 0px -50px 0px'
                };

                const observer = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        try {
                            if (entry.isIntersecting) {
                                const element = entry.target;
                                const delay = element.style.getPropertyValue('--stagger-delay') || 0;
                                
                                setTimeout(() => {
                                    element.classList.add('visible');
                                }, delay * 100);
                            }
                        } catch (error) {
                            console.error('Error in intersection observer:', error);
                        }
                    });
                }, observerOptions);

                // Observe all animated elements
                const animatedElements = safeQuerySelectorAll('.fade-in, .fade-in-left, .fade-in-right, .fade-in-up, .fade-in-scale');
                animatedElements.forEach(el => {
                    observer.observe(el);
                });

                // Timeline items observer
                const timelineObserver = new IntersectionObserver((entries) => {
                    entries.forEach((entry) => {
                        try {
                            if (entry.isIntersecting) {
                                entry.target.classList.add('visible');
                            }
                        } catch (error) {
                            console.error('Error in timeline observer:', error);
                        }
                    });
                }, { threshold: 0.3 });

                const timelineItems = safeQuerySelectorAll('.timeline-item');
                timelineItems.forEach(item => {
                    timelineObserver.observe(item);
                });
            } catch (error) {
                console.error('Error initializing animations:', error);
            }
        }

        // Animated Counter for Statistics
        function initCounters() {
            try {
                const counters = safeQuerySelectorAll('.animate-counter');
                
                const counterObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        try {
                            if (entry.isIntersecting) {
                                const counter = entry.target;
                                const target = parseFloat(counter.dataset.target) || 0;
                                const suffix = counter.textContent.replace(/[0-9.]/g, '');
                                
                                animateCounter(counter, 0, target, suffix, 2000);
                                counterObserver.unobserve(counter);
                            }
                        } catch (error) {
                            console.error('Error in counter observer:', error);
                        }
                    });
                });

                counters.forEach(counter => counterObserver.observe(counter));
            } catch (error) {
                console.error('Error initializing counters:', error);
            }
        }

        function animateCounter(element, start, end, suffix, duration) {
            try {
                const range = end - start;
                const startTime = performance.now();
                
                function updateCounter(currentTime) {
                    try {
                        const elapsed = currentTime - startTime;
                        const progress = Math.min(elapsed / duration, 1);
                        
                        // Easing function for smooth animation
                        const easeOutCubic = 1 - Math.pow(1 - progress, 3);
                        const current = start + (range * easeOutCubic);
                        
                        if (element) {
                            if (end > 1000) {
                                element.textContent = Math.floor(current).toLocaleString() + suffix;
                            } else {
                                element.textContent = current.toFixed(1) + suffix;
                            }
                        }
                        
                        if (progress < 1 && element) {
                            requestAnimationFrame(updateCounter);
                        }
                    } catch (error) {
                        console.error('Error updating counter:', error);
                    }
                }
                
                requestAnimationFrame(updateCounter);
            } catch (error) {
                console.error('Error in animate counter:', error);
            }
        }

        // FAQ Accordion with Enhanced Animation
        function initFAQ() {
            try {
                const faqItems = safeQuerySelectorAll('.faq-item');

                faqItems.forEach(item => {
                    const questionBtn = item.querySelector('.faq-question');
                    const answer = item.querySelector('.faq-answer');
                    const icon = item.querySelector('.faq-icon');

                    safeAddEventListener(questionBtn, 'click', () => {
                        try {
                            const isActive = item.classList.contains('active');

                            // Close all other items
                            faqItems.forEach(otherItem => {
                                if (otherItem !== item && otherItem.classList.contains('active')) {
                                    otherItem.classList.remove('active');
                                    const otherAnswer = otherItem.querySelector('.faq-answer');
                                    const otherIcon = otherItem.querySelector('.faq-icon');
                                    const otherBtn = otherItem.querySelector('.faq-question');
                                    
                                    if (otherAnswer) otherAnswer.style.maxHeight = '0px';
                                    if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
                                    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                                }
                            });

                            // Toggle current item
                            if (!isActive) {
                                item.classList.add('active');
                                if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
                                if (icon) icon.style.transform = 'rotate(45deg)';
                                if (questionBtn) questionBtn.setAttribute('aria-expanded', 'true');
                            } else {
                                item.classList.remove('active');
                                if (answer) answer.style.maxHeight = '0px';
                                if (icon) icon.style.transform = 'rotate(0deg)';
                                if (questionBtn) questionBtn.setAttribute('aria-expanded', 'false');
                            }
                        } catch (error) {
                            console.error('Error in FAQ toggle:', error);
                        }
                    });
                });
            } catch (error) {
                console.error('Error initializing FAQ:', error);
            }
        }

        // Gallery Lightbox with Enhanced Effects
        function initGallery() {
            try {
                const galleryImages = safeQuerySelectorAll(".gallery-img");
                const lightbox = safeQuerySelector("#lightbox");
                const lightboxImg = safeQuerySelector("#lightbox-img");
                const closeBtn = safeQuerySelector("#close-lightbox");

                galleryImages.forEach((img) => {
                    safeAddEventListener(img, 'click', () => {
                        try {
                            if (lightboxImg && lightbox) {
                                lightboxImg.src = img.src;
                                lightboxImg.alt = img.alt || 'Gallery image';
                                lightbox.classList.remove("hidden");
                                lightbox.style.opacity = '0';
                                setTimeout(() => {
                                    if (lightbox) lightbox.style.opacity = '1';
                                }, 10);
                                
                                // Focus management for accessibility
                                if (closeBtn) closeBtn.focus();
                            }
                        } catch (error) {
                            console.error('Error opening lightbox:', error);
                        }
                    });
                });

                function closeLightbox() {
                    try {
                        if (lightbox) {
                            lightbox.style.opacity = '0';
                            setTimeout(() => {
                                if (lightbox && lightboxImg) {
                                    lightbox.classList.add("hidden");
                                    lightboxImg.src = "";
                                    lightboxImg.alt = "";
                                }
                            }, 300);
                        }
                    } catch (error) {
                        console.error('Error closing lightbox:', error);
                    }
                }

                safeAddEventListener(closeBtn, 'click', closeLightbox);

                safeAddEventListener(lightbox, 'click', (e) => {
                    if (e.target === lightbox) {
                        closeLightbox();
                    }
                });

                // Keyboard navigation
                safeAddEventListener(document, 'keydown', (e) => {
                    if (e.key === 'Escape' && lightbox && !lightbox.classList.contains('hidden')) {
                        closeLightbox();
                    }
                });
            } catch (error) {
                console.error('Error initializing gallery:', error);
            }
        }

        // Mouse parallax effect for hero section
        function initMouseParallax() {
            try {
                if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
                
                const hero = safeQuerySelector('#hero');
                const floatingElements = hero ? hero.querySelectorAll('.floating-element') : [];
                
                safeAddEventListener(hero, 'mousemove', (e) => {
                    try {
                        const { clientX, clientY } = e;
                        const { innerWidth, innerHeight } = window;
                        
                        const xPercent = (clientX / innerWidth - 0.5) * 2;
                        const yPercent = (clientY / innerHeight - 0.5) * 2;
                        
                        floatingElements.forEach((element, index) => {
                            const speed = (index + 1) * 0.5;
                            const x = xPercent * speed * 10;
                            const y = yPercent * speed * 10;
                            
                            element.style.transform = `translate(${x}px, ${y}px)`;
                        });
                    } catch (error) {
                        console.error('Error in mouse parallax:', error);
                    }
                });
                
                safeAddEventListener(hero, 'mouseleave', () => {
                    try {
                        floatingElements.forEach((element) => {
                            element.style.transform = 'translate(0, 0)';
                        });
                    } catch (error) {
                        console.error('Error resetting parallax:', error);
                    }
                });
            } catch (error) {
                console.error('Error initializing mouse parallax:', error);
            }
        }

        // Initialize all features
        safeAddEventListener(document, 'DOMContentLoaded', () => {
            try {
                initNavigation();
                initScrollEffects();
                initAnimations();
                initCounters();
                initFAQ();
                initGallery();
                initMouseParallax();
            } catch (error) {
                console.error('Error during initialization:', error);
            }
        });

        // Performance optimization: Throttle resize events
        let resizeTimeout;
        safeAddEventListener(window, 'resize', () => {
            try {
                clearTimeout(resizeTimeout);
                resizeTimeout = setTimeout(() => {
                    // Recalculate any position-dependent elements
                    if (parallaxBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                        const currentScrollY = Math.max(0, window.scrollY);
                        const parallaxOffset = currentScrollY * CONFIG.PARALLAX_SPEED;
                        parallaxBg.style.transform = `translate3d(0, ${parallaxOffset}px, 0)`;
                    }
                }, 250);
            } catch (error) {
                console.error('Error in resize handler:', error);
            }
        });

        // Error boundary for unhandled errors
        safeAddEventListener(window, 'error', (e) => {
            console.error('Unhandled error:', e.error);
        });

        safeAddEventListener(window, 'unhandledrejection', (e) => {
            console.error('Unhandled promise rejection:', e.reason);
        });