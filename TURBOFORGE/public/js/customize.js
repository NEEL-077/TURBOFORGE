// Comprehensive Car Customization System
class CarCustomizer {
    constructor() {
        this.selectedOptions = {};
        this.prices = {};
        this.totalPrice = 0;
        
        // Get base price from URL IMMEDIATELY
        const urlParams = new URLSearchParams(window.location.search);
        const basePriceFromURL = urlParams.get('basePrice');
        this.basePrice = basePriceFromURL ? parseInt(basePriceFromURL) : 50000;
        
        console.log('🚗 CarCustomizer initialized with base price:', this.basePrice);
        
        this.init();
    }

    init() {
        this.setupPricing();
        this.setupEventListeners();
        
        // Load saved customizations first (updates URL if no car selected)
        this.loadSavedCustomizations();
        
        // Then load model from URL (which now has saved car data if needed)
        this.loadModelFromURL();
        
        // Finally update the summary
        this.updateSummary();
        
        // Apply all 3D customizations after a short delay to ensure 3D viewer is ready
        setTimeout(() => this.applyAll3DCustomizations(), 500);
    }
    
    applyAll3DCustomizations() {
        if (!window.car3DViewer) {
            console.log('3D viewer not ready yet');
            return;
        }

        console.log('Applying all 3D customizations:', this.selectedOptions);

        // Apply each exterior customization to the 3D model
        Object.keys(this.selectedOptions).forEach(optionId => {
            const value = this.selectedOptions[optionId];
            this.update3DModel(optionId, value);
        });
    }

    setupPricing() {
        // Pricing for all customization options (INR)
        this.prices = {
            // Exterior
            'body-paint': {
                'metallic': 180000, 'matte': 220000, 'gloss': 150000,
                'pearl': 250000, 'chrome': 380000, 'carbon': 320000
            },
            'license-frame': {
                'carbon-fiber': 8500, 'chrome': 5500, 'black-matte': 4500,
                'gold': 12000, 'led-illuminated': 15000
            },
            'carbon-parts': {
                'hood': 220000, 'mirrors': 45000, 'spoiler': 85000,
                'front-lip': 65000, 'side-skirts': 95000, 'full-kit': 480000
            },
            'roof-racks': {
                'sport': 35000, 'cargo': 28000, 'bike': 32000,
                'ski': 25000, 'kayak': 38000
            },
            'sunroof': {
                'panoramic': 280000, 'tilt-slide': 150000, 'pop-up': 110000,
                't-top': 220000, 'convertible': 550000
            },
            'widebody': {
                'liberty-walk': 850000, 'rocket-bunny': 720000, 'pandem': 780000,
                'custom': 1200000, 'bolt-on': 95000
            },
            'diffusers': {
                'carbon-aggressive': 145000, 'subtle-oem': 55000, 'race-spec': 195000,
                'led-integrated': 165000, 'dual-exit': 175000
            },
            'fender-flares': {
                'bolt-on': 95000, 'molded': 165000, 'carbon-fiber': 225000,
                'wide-arch': 265000, 'rally-spec': 195000
            },

            // Interior
            'seat-covers': {
                'premium-leather': 180000, 'alcantara': 250000, 'carbon-fiber': 320000,
                'nappa-leather': 380000, 'racing-fabric': 120000, 'custom-embroidery': 200000
            },
            'pedal-upgrades': {
                'aluminum-sport': 22000, 'carbon-fiber': 38000, 'racing-style': 28000,
                'led-illuminated': 42000, 'custom-engraved': 52000
            },
            'ambient-lighting': {
                'rgb-color-changing': 75000, 'warm-white': 48000, 'cool-blue': 48000,
                'multi-zone': 95000, 'music-sync': 115000, 'app-controlled': 130000
            },
            'door-panels': {
                'carbon-fiber': 165000, 'wood-grain': 115000, 'aluminum-brushed': 130000,
                'leather-wrapped': 145000, 'custom-stitching': 95000
            },
            'floor-mats': {
                'luxury-carpet': 35000, 'all-weather': 18000, 'custom-logo': 28000,
                'carbon-look': 42000, 'diamond-plate': 25000
            },
            'roof-liner': {
                'black-suede': 75000, 'starlight': 225000, 'custom-color': 62000,
                'alcantara': 130000, 'carbon-pattern': 115000
            },
            'racing-seats': {
                'bucket-seats': 195000, 'recaro-sport': 295000, 'sparco-racing': 265000,
                'bride-seats': 325000, 'custom-fabricated': 420000
            },
            'sound-system': {
                'premium-speakers': 125000, 'subwoofer-system': 195000, 'amplifier-upgrade': 165000,
                'full-audio-kit': 420000, 'competition-grade': 750000
            },

            // Performance
            'engine-options': {
                'turbo-upgrade': 280000, 'supercharger': 420000, 'engine-swap': 1500000,
                'hybrid-conversion': 800000, 'electric-motor': 600000, 'performance-tune': 85000
            },
            'flywheel': {
                'aluminum': 75000, 'carbon-fiber': 165000, 'chromoly': 62000,
                'single-mass': 55000, 'dual-mass': 95000
            },
            'performance-brakes': {
                'brembo-kit': 485000, 'ap-racing': 520000, 'stoptech': 295000,
                'wilwood': 265000, 'akebono': 195000, 'custom-caliper': 65000
            },
            'injectors': {
                'high-flow': 95000, 'racing-spec': 165000, 'e85-compatible': 130000,
                'direct-injection': 195000, 'port-injection': 115000
            },
            'nitrous': {
                'wet-kit': 165000, 'dry-kit': 130000, 'direct-port': 265000,
                'progressive': 195000, 'purge-kit': 185000
            },

            // Wheels, Tires & Brakes
            'rims': {
                'forged-lightweight': 320000, 'carbon-fiber': 850000, 'multi-spoke': 250000,
                'deep-dish': 280000, 'split-spoke': 240000, 'custom-machined': 420000
            },
            'rim-finish': {
                'gloss-black': 25000, 'matte-black': 25000, 'bronze': 32000,
                'chrome': 45000, 'gunmetal': 28000, 'custom-color': 35000
            },
            'tires': {
                'low-profile': 130000, 'track-tires': 195000, 'all-season': 165000,
                'drag-radials': 145000, 'off-road': 185000, 'winter-performance': 155000
            },
            'brake-calipers': {
                'red': 52000, 'yellow': 52000, 'blue': 52000,
                'green': 52000, 'orange': 52000, 'custom': 65000
            },
            'brake-rotors': {
                'slotted': 78000, 'drilled': 78000, 'slotted-drilled': 98000,
                'carbon-ceramic': 380000, 'floating': 165000
            },

            // Lighting
            'headlights': {
                'led-projector': 115000, 'hid-xenon': 95000, 'adaptive-led': 165000,
                'laser-headlights': 285000, 'angel-eyes': 75000, 'sequential': 55000
            },
            'fog-lights': {
                'led-fog': 38000, 'halo-fog': 52000, 'projector-fog': 45000,
                'color-changing': 65000, 'off-road': 78000
            },
            'drls': {
                'led-strip': 32000, 'c-shape': 45000, 'sequential-drl': 58000,
                'integrated': 78000, 'custom-shape': 65000
            },
            'tail-lights': {
                'led-sequential': 78000, 'smoked-lens': 52000, 'clear-lens': 45000,
                'fiber-optic': 98000, 'custom-design': 130000
            },
            'underglow': {
                'rgb-strips': 52000, 'neon-tubes': 38000, 'app-controlled': 78000,
                'music-sync': 98000, 'chase-effect': 65000
            },

            // Tech & Electronics
            'gps-navigation': {
                'android-auto': 52000, 'apple-carplay': 52000, 'built-in-gps': 78000,
                'heads-up-display': 130000, 'voice-control': 98000, 'offline-maps': 38000
            },
            'cameras': {
                'reverse-camera': 32000, '360-view': 130000, 'blind-spot': 78000,
                'dash-cam': 25000, 'interior-cam': 38000, 'night-vision': 195000
            },
            'parking-sensors': {
                'ultrasonic': 38000, 'electromagnetic': 52000, 'front-rear': 65000,
                'side-sensors': 45000, 'visual-display': 58000
            },
            'remote-start': {
                'key-fob': 32000, 'smartphone-app': 52000, 'long-range': 45000,
                'auto-start': 38000, 'climate-control': 65000
            },
            'digital-cluster': {
                'full-digital': 165000, 'hybrid-analog': 115000, 'customizable': 130000,
                'racing-display': 145000, 'hud-projection': 195000
            },
            'hud-display': {
                'windshield-hud': 130000, 'combiner-hud': 98000, 'ar-hud': 265000,
                'speed-display': 52000, 'navigation-hud': 115000
            }
        };
    }

    setupEventListeners() {
        // Get all select elements
        const selects = document.querySelectorAll('.customization-section select');
        
        selects.forEach(select => {
            select.addEventListener('change', (e) => {
                this.handleOptionChange(e.target.id, e.target.value);
            });
        });

        // Action buttons
        document.getElementById('save-configuration')?.addEventListener('click', () => this.saveConfiguration());
        document.getElementById('save-fav')?.addEventListener('click', () => this.saveToFavorites());
        document.getElementById('reset-all')?.addEventListener('click', () => this.resetAll());
        
        // Update checkout link
        this.updateCheckoutLink();
    }

    handleOptionChange(optionId, value) {
        if (value) {
            this.selectedOptions[optionId] = value;
        } else {
            delete this.selectedOptions[optionId];
        }
        
        // Update 3D model based on exterior customization changes
        if (window.car3DViewer) {
            this.update3DModel(optionId, value);
        }
        
        this.updateSummary();
        this.updateCheckoutLink();
        
        // Auto-save customizations
        this.autoSaveCustomizations();
    }
    
    update3DModel(optionId, value) {
        if (!window.car3DViewer) return;

        console.log('Updating 3D model:', optionId, '=', value);

        switch(optionId) {
            case 'body-paint':
                window.car3DViewer.updateBodyPaint(value);
                break;
            
            case 'carbon-parts':
                window.car3DViewer.updateCarbonParts(value);
                break;
            
            case 'sunroof':
                window.car3DViewer.updateSunroof(value);
                break;
            
            case 'widebody':
                window.car3DViewer.updateWidebody(value);
                break;
            
            case 'diffusers':
                window.car3DViewer.updateDiffuser(value);
                break;
            
            case 'fender-flares':
                window.car3DViewer.updateFenderFlares(value);
                break;
            
            case 'roof-racks':
                window.car3DViewer.updateRoofRack(value);
                break;
            
            case 'license-frame':
                window.car3DViewer.updateLicenseFrame(value);
                break;
        }
    }
    
    autoSaveCustomizations() {
        const carData = this.getCarDataFromURL();
        const config = {
            selectedOptions: this.selectedOptions,
            totalPrice: this.totalPrice,
            carData: carData,
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('carCustomization', JSON.stringify(config));
        console.log('Auto-saved customizations for car:', carData.model || carData.carId);
    }

    updateSummary() {
        const summaryDiv = document.getElementById('customization-summary');
        const totalPriceSpan = document.getElementById('total-price');
        
        if (!summaryDiv || !totalPriceSpan) return;

        let summaryHTML = '';
        
        // Start with base price (ensure it's a number)
        this.totalPrice = parseInt(this.basePrice) || 50000;

        if (Object.keys(this.selectedOptions).length === 0) {
            summaryHTML = '<p style="color: var(--muted); text-align: center; padding: 2rem;">Select customization options to see your build summary here.</p>';
        } else {
            summaryHTML += `<div class="summary-item">
                <span class="item-name">Base Car Price</span>
                <span class="item-price">₹${this.basePrice.toLocaleString('en-IN')}</span>
            </div>`;

            // Group options by category
            const categories = {
                'Exterior': ['body-paint', 'license-frame', 'carbon-parts', 'roof-racks', 'sunroof', 'widebody', 'diffusers', 'fender-flares'],
                'Interior': ['seat-covers', 'pedal-upgrades', 'ambient-lighting', 'door-panels', 'floor-mats', 'roof-liner', 'racing-seats', 'sound-system'],
                'Performance': ['engine-options', 'flywheel', 'performance-brakes', 'injectors', 'nitrous'],
                'Wheels & Brakes': ['rims', 'rim-finish', 'tires', 'brake-calipers', 'brake-rotors'],
                'Lighting': ['headlights', 'fog-lights', 'drls', 'tail-lights', 'underglow'],
                'Tech & Electronics': ['gps-navigation', 'cameras', 'parking-sensors', 'remote-start', 'digital-cluster', 'hud-display']
            };

            Object.entries(categories).forEach(([categoryName, optionIds]) => {
                const categoryOptions = optionIds.filter(id => this.selectedOptions[id]);
                
                if (categoryOptions.length > 0) {
                    summaryHTML += `<div style="margin: 1rem 0; padding: 0.5rem 0; border-top: 1px solid rgba(255,255,255,0.1);">
                        <strong style="color: var(--accent); font-size: 0.9rem;">${categoryName}</strong>
                    </div>`;
                    
                    categoryOptions.forEach(optionId => {
                        const value = this.selectedOptions[optionId];
                        const price = this.prices[optionId]?.[value] || 0;
                        const displayName = this.getDisplayName(optionId, value);
                        
                        this.totalPrice += price;
                        
                        summaryHTML += `<div class="summary-item">
                            <span class="item-name">${displayName}</span>
                            <span class="item-price">₹${price.toLocaleString('en-IN')}</span>
                        </div>`;
                    });
                }
            });
        }

        summaryDiv.innerHTML = summaryHTML;
        totalPriceSpan.textContent = this.totalPrice.toLocaleString('en-IN');
        
        console.log('Summary updated - Base Price:', this.basePrice, 'Total Price:', this.totalPrice);
    }

    getDisplayName(optionId, value) {
        // Convert option ID and value to readable names
        const optionNames = {
            'body-paint': 'Body Paint/Wrap',
            'license-frame': 'License Plate Frame',
            'carbon-parts': 'Carbon Fiber Parts',
            'roof-racks': 'Roof Racks',
            'sunroof': 'Sunroof',
            'widebody': 'Wide-body Kit',
            'diffusers': 'Rear Diffuser',
            'fender-flares': 'Fender Flares',
            'seat-covers': 'Seat Covers',
            'pedal-upgrades': 'Pedal Upgrade',
            'ambient-lighting': 'Ambient Lighting',
            'door-panels': 'Door Panels',
            'floor-mats': 'Floor Mats',
            'roof-liner': 'Roof Liner',
            'racing-seats': 'Racing Seats',
            'sound-system': 'Sound System',
            'engine-options': 'Engine Upgrade',
            'flywheel': 'Flywheel',
            'performance-brakes': 'Performance Brakes',
            'injectors': 'Fuel Injectors',
            'nitrous': 'Nitrous System',
            'rims': 'Wheels',
            'rim-finish': 'Wheel Finish',
            'tires': 'Tires',
            'brake-calipers': 'Brake Calipers',
            'brake-rotors': 'Brake Rotors',
            'headlights': 'Headlights',
            'fog-lights': 'Fog Lights',
            'drls': 'DRLs',
            'tail-lights': 'Tail Lights',
            'underglow': 'Underglow',
            'gps-navigation': 'GPS Navigation',
            'cameras': 'Camera System',
            'parking-sensors': 'Parking Sensors',
            'remote-start': 'Remote Start',
            'digital-cluster': 'Digital Cluster',
            'hud-display': 'HUD Display'
        };

        const valueNames = {
            'metallic': 'Metallic Paint',
            'matte': 'Matte Finish',
            'gloss': 'High Gloss',
            'pearl': 'Pearl Effect',
            'chrome': 'Chrome Wrap',
            'carbon': 'Carbon Fiber Wrap',
            'carbon-fiber': 'Carbon Fiber',
            'led-illuminated': 'LED Illuminated',
            'panoramic': 'Panoramic',
            'convertible': 'Full Convertible',
            'liberty-walk': 'Liberty Walk Style',
            'rocket-bunny': 'Rocket Bunny Kit',
            'premium-leather': 'Premium Leather',
            'alcantara': 'Alcantara Suede',
            'rgb-color-changing': 'RGB Color Changing',
            'turbo-upgrade': 'Turbocharger Upgrade',
            'supercharger': 'Supercharger Kit',
            'brembo-kit': 'Brembo Big Brake Kit',
            'forged-lightweight': 'Forged Lightweight',
            'led-projector': 'LED Projector',
            'android-auto': 'Android Auto',
            'apple-carplay': 'Apple CarPlay'
        };

        const optionName = optionNames[optionId] || optionId.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
        const valueName = valueNames[value] || value.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
        
        return `${optionName}: ${valueName}`;
    }

    saveConfiguration() {
        const carData = this.getCarDataFromURL();
        const config = {
            selectedOptions: this.selectedOptions,
            totalPrice: this.totalPrice,
            carData: carData, // Save car information
            timestamp: new Date().toISOString()
        };
        
        localStorage.setItem('carCustomization', JSON.stringify(config));
        this.showNotification('Configuration saved successfully!', 'success');
    }
    
    loadSavedCustomizations() {
        try {
            const savedConfig = localStorage.getItem('carCustomization');
            if (!savedConfig) {
                console.log('No saved customizations found');
                return;
            }
            
            const config = JSON.parse(savedConfig);
            console.log('Loading saved customizations:', config);
            
            // Get current car data from URL
            const urlParams = new URLSearchParams(window.location.search);
            const currentCarId = urlParams.get('carId');
            const currentModel = urlParams.get('model');
            const hasCarInURL = urlParams.has('model') || urlParams.has('carId');
            
            // Check if this is a different car than the saved one
            const isDifferentCar = (currentCarId && config.carData?.carId && currentCarId !== config.carData.carId) ||
                                 (currentModel && config.carData?.model && currentModel !== config.carData.model);
            
            if (isDifferentCar) {
                console.log('🚗 Different car selected - clearing previous customizations');
                console.log('Current car:', { carId: currentCarId, model: currentModel });
                console.log('Saved car:', config.carData);
                
                // Clear saved customizations for different car
                localStorage.removeItem('carCustomization');
                this.selectedOptions = {};
                
                // Reset all select elements
                const selects = document.querySelectorAll('.customization-section select');
                selects.forEach(select => {
                    select.value = '';
                });
                
                this.showNotification('Starting fresh customization for new car!', 'info');
                return;
            }
            
            // If no car in URL, use saved car data (continuing previous session)
            if (!hasCarInURL && config.carData) {
                console.log('No car in URL, loading saved car:', config.carData);
                
                // Update URL with saved car data
                const newURL = new URL(window.location.href);
                if (config.carData.model) newURL.searchParams.set('model', config.carData.model);
                if (config.carData.image) newURL.searchParams.set('image', config.carData.image);
                if (config.carData.category) newURL.searchParams.set('category', config.carData.category);
                if (config.carData.basePrice) newURL.searchParams.set('basePrice', config.carData.basePrice);
                if (config.carData.carId) newURL.searchParams.set('carId', config.carData.carId);
                
                // Update URL without reloading
                window.history.replaceState({}, '', newURL);
                
                console.log('Updated URL with saved car data');
            }
            
            // Restore selected options only if it's the same car
            if (config.selectedOptions && !isDifferentCar) {
                this.selectedOptions = config.selectedOptions;
                
                // Update all select elements to match saved options
                Object.keys(config.selectedOptions).forEach(optionId => {
                    const selectElement = document.getElementById(optionId);
                    if (selectElement) {
                        selectElement.value = config.selectedOptions[optionId];
                    }
                });
                
                console.log('Restored customizations for same car:', this.selectedOptions);
                this.showNotification('Restored your previous customizations!', 'success');
            }
            
        } catch (error) {
            console.error('Error loading saved customizations:', error);
        }
    }

    async saveToFavorites() {
        // Check if user is logged in
        const currentUser = MNS.user.getCurrentUser();
        console.log('Current user:', currentUser);
        
        if (!currentUser) {
            this.showNotification('Please log in to save favorites', 'error');
            setTimeout(() => {
                window.location.href = '/login';
            }, 1500);
            return;
        }

        // Get car data from URL
        const carData = this.getCarDataFromURL();
        console.log('Car data:', carData);
        
        if (!carData.carId) {
            this.showNotification('Please select a car from the Cars page first', 'error');
            setTimeout(() => {
                window.location.href = '/cars';
            }, 2000);
            return;
        }

        // Prepare configuration data for database
        const configuration = {
            engine: this.selectedOptions['engine-options'] || 'Standard',
            exhaust: this.selectedOptions['exhaust-system'] || 'Standard',
            spoiler: this.selectedOptions['carbon-parts'] || 'None',
            fabric: this.selectedOptions['seat-covers'] || 'Standard',
            color: this.selectedOptions['body-paint'] || 'Black',
            totalPrice: this.totalPrice,
            customizations: this.selectedOptions,
            summary: this.generateDetailedSummary()
        };

        // Get user ID - try both id and _id fields
        const userId = currentUser.id || currentUser._id;
        
        console.log('Saving favorite with config:', {
            userId: userId,
            carId: carData.carId,
            configuration
        });

        try {
            // Save to database via API
            const result = await MNS.api.saveFavorite(userId, carData.carId, configuration);
            console.log('Favorite saved successfully:', result);
            
            // Also save to localStorage as backup
            const localConfig = {
                selectedOptions: this.selectedOptions,
                totalPrice: this.totalPrice,
                model: carData.model,
                carId: carData.carId,
                timestamp: new Date().toISOString()
            };
            
            let favorites = JSON.parse(localStorage.getItem('customizationFavorites') || '[]');
            favorites.push(localConfig);
            localStorage.setItem('customizationFavorites', JSON.stringify(favorites));
            
            this.showNotification('Added to favorites!', 'success');
        } catch (error) {
            console.error('Failed to save favorite:', error);
            this.showNotification('Failed to save favorite. Please try again.', 'error');
        }
    }

    resetAll() {
        if (confirm('Are you sure you want to reset all customizations?')) {
            this.selectedOptions = {};
            
            // Reset all select elements
            const selects = document.querySelectorAll('.customization-section select');
            selects.forEach(select => {
                select.value = '';
            });
            
            // Clear saved customizations from localStorage
            localStorage.removeItem('carCustomization');
            
            this.updateSummary();
            this.updateCheckoutLink();
            this.showNotification('All customizations reset', 'info');
        }
    }

    updateCheckoutLink() {
        const checkoutLink = document.getElementById('go-checkout');
        if (checkoutLink) {
            const carData = this.getCarDataFromURL();
            
            // Prepare comprehensive checkout data
            const checkoutData = {
                carName: carData.model,
                carId: carData.carId || 'custom-build',
                carImage: carData.image,
                carCategory: carData.category,
                selectedOptions: this.selectedOptions,
                totalPrice: this.totalPrice,
                basePrice: this.basePrice,
                timestamp: new Date().toISOString(),
                config: {
                    // Convert our new format to match checkout expectations
                    totalPrice: this.totalPrice,
                    customizations: this.selectedOptions,
                    summary: this.generateDetailedSummary(),
                    carImage: carData.image,
                    carCategory: carData.category
                }
            };
            
            // Store in localStorage for checkout page
            localStorage.setItem('mns_checkout', JSON.stringify(checkoutData));
            
            // Also add URL parameters as backup
            const params = new URLSearchParams();
            params.set('model', carData.model);
            params.set('total', this.totalPrice);
            params.set('image', carData.image || '');
            params.set('category', carData.category || '');
            
            checkoutLink.href = `/checkout?${params.toString()}`;
        }
    }

    generateDetailedSummary() {
        const summary = [];
        
        // Group options by category for better display
        const categories = {
            'Exterior': ['body-paint', 'license-frame', 'carbon-parts', 'roof-racks', 'sunroof', 'widebody', 'diffusers', 'fender-flares'],
            'Interior': ['seat-covers', 'pedal-upgrades', 'ambient-lighting', 'door-panels', 'floor-mats', 'roof-liner', 'racing-seats', 'sound-system'],
            'Performance': ['engine-options', 'flywheel', 'performance-brakes', 'injectors', 'nitrous'],
            'Wheels & Brakes': ['rims', 'rim-finish', 'tires', 'brake-calipers', 'brake-rotors'],
            'Lighting': ['headlights', 'fog-lights', 'drls', 'tail-lights', 'underglow'],
            'Tech & Electronics': ['gps-navigation', 'cameras', 'parking-sensors', 'remote-start', 'digital-cluster', 'hud-display']
        };

        Object.entries(categories).forEach(([categoryName, optionIds]) => {
            const categoryOptions = optionIds.filter(id => this.selectedOptions[id]);
            
            if (categoryOptions.length > 0) {
                categoryOptions.forEach(optionId => {
                    const value = this.selectedOptions[optionId];
                    const price = this.prices[optionId]?.[value] || 0;
                    const displayName = this.getDisplayName(optionId, value);
                    
                    summary.push({
                        category: categoryName,
                        name: displayName,
                        price: price,
                        optionId: optionId,
                        value: value
                    });
                });
            }
        });

        return summary;
    }

    loadModelFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        const model = urlParams.get('model') || 'Custom Build';
        const image = urlParams.get('image');
        const category = urlParams.get('category');
        const basePrice = urlParams.get('basePrice');
        const carId = urlParams.get('carId');
        
        // Update hero section
        const modelLabel = document.getElementById('model-label');
        const categoryLabel = document.getElementById('category-label');
        const basePriceLabel = document.getElementById('base-price-label');
        
        if (modelLabel) {
            modelLabel.textContent = `Model: ${model}`;
        }
        
        if (categoryLabel && category) {
            categoryLabel.textContent = `Category: ${category}`;
        }
        
        // Update base price if provided in URL
        if (basePrice) {
            this.basePrice = parseInt(basePrice);
            console.log(' Base price set from URL:', this.basePrice);
        } else {
            console.log(' No base price in URL, using default:', this.basePrice);
        }
        
        // Update base price label
        if (basePriceLabel) {
            basePriceLabel.textContent = `Base Price: ₹${this.basePrice.toLocaleString('en-IN')}`;
        }
        
        // Update car preview section
        this.updateCarPreview(model, image, category, basePrice);
        
        // Update hero background if image is available
        if (image) {
            this.updateHeroBackground(image);
        }
        
        // Update summary with correct base price
        this.updateSummary();
    }

    updateCarPreview(model, image, category, basePrice) {
        const carImageContainer = document.getElementById('car-image-container');
        const carPreviewImage = document.getElementById('car-preview-image');
        const carPlaceholder = document.getElementById('car-placeholder');
        const carNameDisplay = document.getElementById('car-name-display');
        const carCategoryDisplay = document.getElementById('car-category-display');
        
        // Update car name and category
        if (carNameDisplay) {
            carNameDisplay.textContent = model || 'Custom Build';
        }
        
        if (carCategoryDisplay) {
            if (category && basePrice) {
                carCategoryDisplay.innerHTML = `
                    <span class="meta">${category}</span>
                    <div class="price-highlight">Starting at ₹${parseInt(basePrice).toLocaleString('en-IN')}</div>
                `;
            } else if (category) {
                carCategoryDisplay.textContent = category;
            } else {
                carCategoryDisplay.textContent = 'Luxury Vehicle';
            }
        }
        
        // Update car image
        if (image && image !== '' && carPreviewImage && carPlaceholder) {
            carPreviewImage.src = `/images/${image}`;
            carPreviewImage.alt = model;
            
            carPreviewImage.onload = () => {
                carPreviewImage.style.display = 'block';
                carPlaceholder.style.display = 'none';
            };
            
            carPreviewImage.onerror = () => {
                carPreviewImage.style.display = 'none';
                carPlaceholder.style.display = 'flex';
                carPlaceholder.innerHTML = `
                    <i class="fas fa-car"></i>
                    <p>${model}</p>
                `;
            };
        } else if (carPlaceholder) {
            carPlaceholder.style.display = 'flex';
            carPlaceholder.innerHTML = `
                <i class="fas fa-car"></i>
                <p>${model || 'Custom Build'}</p>
            `;
        }
    }

    updateHeroBackground(image) {
        const heroBg = document.getElementById('hero-bg');
        if (heroBg && image) {
            heroBg.style.backgroundImage = `url('/images/${image}')`;
            heroBg.style.backgroundSize = 'cover';
            heroBg.style.backgroundPosition = 'center';
            heroBg.style.opacity = '0.3';
        }
    }

    getModelFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return urlParams.get('model') || 'Custom Build';
    }

    getCarDataFromURL() {
        const urlParams = new URLSearchParams(window.location.search);
        return {
            model: urlParams.get('model') || 'Custom Build',
            image: urlParams.get('image'),
            category: urlParams.get('category'),
            basePrice: urlParams.get('basePrice'),
            carId: urlParams.get('carId')
        };
    }

    showNotification(message, type = 'info') {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--card);
            color: var(--text);
            padding: 1rem 1.5rem;
            border-radius: 10px;
            border-left: 4px solid var(--accent);
            box-shadow: var(--shadow);
            z-index: 10000;
            animation: slideIn 0.3s ease;
        `;
        
        if (type === 'success') {
            notification.style.borderLeftColor = '#2ed573';
        } else if (type === 'error') {
            notification.style.borderLeftColor = '#ff4757';
        }
        
        notification.textContent = message;
        document.body.appendChild(notification);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the customizer when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.carCustomizer = new CarCustomizer();
});

// Add CSS for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);
