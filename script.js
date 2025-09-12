// Variables globales
let selectedCategory = '';
let selectedVolumeMethod = '';
let selectedShape = '';
let navigationHistory = ['step1']; // Historial de navegación

// Textos de ayuda
const helpTexts = {
    'mantenimiento': 'El mantenimiento preventivo se aplica cuando tu piscina tiene agua clara y limpia. Es para mantener la calidad del agua y prevenir problemas.',
    'limpieza': 'La limpieza correctiva se aplica cuando tu piscina ya tiene agua turbia, verdosa o con problemas visibles. Requiere dosis más altas para recuperar la claridad.',
    'volumen-directo': 'Si ya conoces el volumen total de agua de tu piscina en litros, puedes ingresarlo directamente. Normalmente viene especificado en las características de la piscina.',
    'calcular-medidas': 'Si no conoces el volumen exacto, puedes calcularlo ingresando las medidas de tu piscina. Te ayudaremos a obtener el volumen correcto.',
    'rectangular': 'Selecciona esta opción si tu piscina tiene forma cuadrada o rectangular. Necesitarás el largo, ancho y profundidad promedio.',
    'circular': 'Selecciona esta opción si tu piscina es redonda u ovalada. Necesitarás el diámetro y la profundidad promedio.',
    'volumen-litros': 'Ingresa el volumen total de agua de tu piscina en litros. Por ejemplo: una piscina de 8x4x1.5 metros tiene aproximadamente 48,000 litros.',
    'largo': 'Mide el largo de tu piscina en metros. Es la dimensión más larga de la piscina.',
    'ancho': 'Mide el ancho de tu piscina en metros. Es la dimensión más corta de la piscina.',
    'profundidad': 'Mide la profundidad promedio de tu piscina. Si tiene diferentes profundidades, calcula el promedio entre la parte más honda y la más baja.',
    'diametro': 'Mide el diámetro de tu piscina redonda en metros. Es la distancia de un extremo al otro pasando por el centro.'
};

// Dosis por cada 1000 litros
const doses = {
    mantenimiento: {
        chlorine: 5,    // gramos
        copper: 1,      // gramos
        aluminum: 10    // gramos
    },
    limpieza: {
        chlorine: 10,   // gramos
        copper: 2,      // gramos
        aluminum: 15    // gramos
    }
};

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    // Botones de categoría
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectedCategory = this.dataset.category;
            addToHistory('step2');
            showStep('step2');
        });
    });

    // Botones de método de volumen
    document.querySelectorAll('.volume-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectedVolumeMethod = this.dataset.method;
            if (selectedVolumeMethod === 'direct') {
                addToHistory('step3a');
                showStep('step3a');
            } else {
                addToHistory('step3b');
                showStep('step3b');
            }
        });
    });

    // Botones de forma de piscina
    document.querySelectorAll('.shape-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            selectedShape = this.dataset.shape;
            if (selectedShape === 'rectangular') {
                addToHistory('step4a');
                showStep('step4a');
            } else {
                addToHistory('step4b');
                showStep('step4b');
            }
        });
    });

    // Iconos de ayuda
    document.querySelectorAll('.help-icon').forEach(icon => {
        icon.addEventListener('click', function(e) {
            e.stopPropagation();
            showHelp(this.dataset.help);
        });
    });

    // Validación de entrada en tiempo real
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.addEventListener('input', function() {
            validateInput(this);
        });
    });
});

// Funciones de navegación
function addToHistory(stepId) {
    navigationHistory.push(stepId);
}

function goBack(targetStep) {
    // Limpiar campos si es necesario
    clearInputs();
    
    // Actualizar historial
    const targetIndex = navigationHistory.indexOf(targetStep);
    if (targetIndex !== -1) {
        navigationHistory = navigationHistory.slice(0, targetIndex + 1);
    }
    
    showStep(targetStep);
}

function goBackFromResults() {
    // Determinar a qué paso regresar basado en el método seleccionado
    if (selectedVolumeMethod === 'direct') {
        goBack('step3a');
    } else if (selectedShape === 'rectangular') {
        goBack('step4a');
    } else if (selectedShape === 'circular') {
        goBack('step4b');
    } else {
        goBack('step3b');
    }
}

function clearInputs() {
    // Limpiar solo los campos del paso actual para permitir correcciones
    const currentStep = document.querySelector('.step.active');
    if (currentStep) {
        const inputs = currentStep.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.style.borderColor = '#e2e8f0';
            input.style.backgroundColor = '#f7fafc';
        });
    }
}

// Función para mostrar pasos
function showStep(stepId) {
    // Ocultar todos los pasos
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Mostrar el paso seleccionado
    document.getElementById(stepId).classList.add('active');
}

// Función para mostrar ayuda
function showHelp(helpKey) {
    const tooltip = document.getElementById('help-tooltip');
    const tooltipText = document.getElementById('tooltip-text');
    
    tooltipText.textContent = helpTexts[helpKey] || 'Información no disponible.';
    tooltip.classList.add('show');
}

// Función para ocultar tooltip
function hideTooltip() {
    document.getElementById('help-tooltip').classList.remove('show');
}

// Función para validar entrada
function validateInput(input) {
    const value = parseFloat(input.value);
    
    if (isNaN(value) || value <= 0) {
        input.style.borderColor = '#e53e3e';
        input.style.backgroundColor = '#fed7d7';
    } else {
        input.style.borderColor = '#48bb78';
        input.style.backgroundColor = '#f0fff4';
    }
}

// Función para calcular dosis directamente
function calculateDoses() {
    const volumeInput = document.getElementById('volume-direct');
    const volume = parseFloat(volumeInput.value);
    
    if (isNaN(volume) || volume <= 0) {
        alert('Por favor, ingresa un volumen válido mayor a 0.');
        volumeInput.focus();
        return;
    }
    
    displayResults(volume);
}

// Función para calcular desde medidas
function calculateFromMeasurements(shape) {
    let volume = 0;
    
    if (shape === 'rectangular') {
        const length = parseFloat(document.getElementById('length').value);
        const width = parseFloat(document.getElementById('width').value);
        const depth = parseFloat(document.getElementById('depth-rect').value);
        
        if (isNaN(length) || isNaN(width) || isNaN(depth) || 
            length <= 0 || width <= 0 || depth <= 0) {
            alert('Por favor, ingresa todas las medidas válidas mayores a 0.');
            return;
        }
        
        // Volumen = largo × ancho × profundidad × 1000 (para convertir m³ a litros)
        volume = length * width * depth * 1000;
        
    } else if (shape === 'circular') {
        const diameter = parseFloat(document.getElementById('diameter').value);
        const depth = parseFloat(document.getElementById('depth-circ').value);
        
        if (isNaN(diameter) || isNaN(depth) || diameter <= 0 || depth <= 0) {
            alert('Por favor, ingresa todas las medidas válidas mayores a 0.');
            return;
        }
        
        // Volumen = π × (radio)² × profundidad × 1000
        const radius = diameter / 2;
        volume = Math.PI * radius * radius * depth * 1000;
    }
    
    displayResults(volume);
}

// Función para mostrar resultados
function displayResults(volume) {
    // Redondear volumen a entero
    volume = Math.round(volume);
    
    // Calcular dosis
    const categoryDoses = doses[selectedCategory];
    const volumeInThousands = volume / 1000;
    
    const chlorineDose = Math.round(categoryDoses.chlorine * volumeInThousands);
    const copperDose = Math.round(categoryDoses.copper * volumeInThousands * 10) / 10; // Una decimal
    const aluminumDose = Math.round(categoryDoses.aluminum * volumeInThousands);
    
    // Mostrar resultados
    document.getElementById('calculated-volume').textContent = volume.toLocaleString();
    document.getElementById('chlorine-dose').textContent = chlorineDose.toLocaleString() + ' g';
    document.getElementById('copper-dose').textContent = copperDose.toLocaleString() + ' g';
    document.getElementById('aluminum-dose').textContent = aluminumDose.toLocaleString() + ' g';
    
    // Añadir al historial y mostrar resultados
    addToHistory('results');
    showStep('results');
}

// Función para reiniciar calculadora
function restartCalculator() {
    // Resetear variables
    selectedCategory = '';
    selectedVolumeMethod = '';
    selectedShape = '';
    
    // Resetear historial de navegación
    navigationHistory = ['step1'];
    
    // Limpiar inputs
    document.querySelectorAll('input[type="number"]').forEach(input => {
        input.value = '';
        input.style.borderColor = '#e2e8f0';
        input.style.backgroundColor = '#f7fafc';
    });
    
    // Volver al primer paso
    showStep('step1');
}

// Cerrar tooltip al hacer clic fuera
document.addEventListener('click', function(e) {
    const tooltip = document.getElementById('help-tooltip');
    if (!tooltip.contains(e.target) && !e.target.classList.contains('help-icon')) {
        hideTooltip();
    }
});

// Manejar tecla Escape para cerrar tooltip
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideTooltip();
    }
});

// Función para formatear números con separadores de miles
Number.prototype.toLocaleString = function() {
    return this.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

