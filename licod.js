// Load the optional 3D view independently from navigation and contextual help.
const status = document.getElementById('licodLoadStatus');
const stages = [...document.querySelectorAll('.licod-stage')];
const pets = [];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const particles = !reducedMotion;


function showFallback(stage) {
    stage.classList.remove('licod-ready');
    stage.dataset.state = 'fallback';
    if (stage.id === 'licodMainStage') {
        status.hidden = false;
        status.textContent = 'Licod em modo imagem. A ajuda das seções continua disponível no cantinho.';
    }
}

try {
    const { mountPetGalactico } = await import('./assets/licod/pet-galactico-widget.js');
    for (const stage of stages) {
        let pet;
        const timeout = setTimeout(() => {
            pet?.destroy();
            showFallback(stage);
        }, 15000);
        const fail = () => {
            clearTimeout(timeout);
            pet?.destroy();
            showFallback(stage);
        };
        stage.addEventListener('petgalactico:error', fail, { once: true });
        try {
            pet = mountPetGalactico(stage, {
                onReady(controller) {
                    clearTimeout(timeout);
                    stage.classList.add('licod-ready');
                    stage.dataset.state = 'ready';
                    controller.setBinaryParticles(particles);
                    if (stage.id === 'licodMainStage') {
                        status.textContent = '';
                        status.hidden = true;
                    }
                }
            });
            pets.push(pet);
        } catch (error) {
            fail();
            console.warn('A Licod usará a imagem alternativa.', error);
        }
    }
} catch (error) {
    stages.forEach(showFallback);
    console.warn('Não foi possível iniciar a Licod 3D.', error);
}

window.addEventListener('pagehide', event => {
    if (!event.persisted) pets.forEach(pet => pet.destroy());
});
