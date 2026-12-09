
// Função para carregar o vídeo selecionado
// Função para carregar o vídeo selecionado
document.querySelectorAll('#videoItems li').forEach(item => {
    item.addEventListener('click', () => {
        const videoSrc = item.getAttribute('data-video-src'); // Obtém o link do vídeo
        const videoTitle = item.textContent; // Obtém o título do vídeo

        // Atualiza o título do vídeo
        document.getElementById('videoTitle').textContent = videoTitle;

        // Limpa o container antes de adicionar o novo vídeo
        const videoContainer = document.getElementById('videoContainer');
        videoContainer.innerHTML = '';

        // Cria um elemento <video> para reproduzir o vídeo
        const videoElement = document.createElement('video');
        videoElement.setAttribute('src', videoSrc);
        videoElement.setAttribute('controls', ''); // Adiciona controles ao player
        videoElement.setAttribute('width', '560');
        videoElement.setAttribute('height', '400');
        videoElement.style.borderRadius = '15px'; // Estilização opcional

        // Adiciona o elemento de vídeo ao container
        videoContainer.appendChild(videoElement);

        // Armazena o link do vídeo atual em uma variável global
        window.currentVideoSrc = videoSrc;
    });
});

// Função para copiar o link do vídeo
function copiarLink() {
    const videoSrc = window.currentVideoSrc; // Obtém o link do vídeo atual
    if (videoSrc) {
        navigator.clipboard.writeText(videoSrc).then(() => {
            alert('Link copiado para a área de transferência!');
        }).catch(err => {
            console.error('Erro ao copiar o link:', err);
        });
    } else {
        alert('Nenhum vídeo selecionado.');
    }
}

// Função para baixar o vídeo
function baixarVideo() {
    const videoSrc = window.currentVideoSrc; // Obtém o link do vídeo atual

    if (!videoSrc) {
        alert('Nenhum vídeo selecionado.');
        return;
    }

    // Exibe uma mensagem informando que o download começou
    alert('Iniciando o download...');

    // Usa fetch para baixar o arquivo como um Blob
    fetch(videoSrc)
        .then(response => {
            if (!response.ok) {
                throw new Error('Erro ao acessar o vídeo. Verifique o link.');
            }
            return response.blob(); // Converte a resposta em um Blob
        })
        .then(blob => {
            // Cria um objeto URL para o Blob
            const url = window.URL.createObjectURL(blob);

            // Cria um elemento <a> para iniciar o download
            const a = document.createElement('a');
            a.href = url;
            a.download = 'video.mp4'; // Define o nome do arquivo de download
            document.body.appendChild(a);

            // Simula o clique no elemento <a> para iniciar o download
            a.click();

            // Remove o elemento <a> após o download
            document.body.removeChild(a);

            // Libera o objeto URL para liberar memória
            window.URL.revokeObjectURL(url);

            // Exibe uma mensagem informando que o download foi concluído
            alert('O vídeo foi baixado e estará disponível na pasta de downloads do seu computador.');
        })
        .catch(error => {
            console.error('Erro ao baixar o vídeo:', error);
            alert('Ocorreu um erro ao baixar o vídeo. Verifique sua conexão ou o link do vídeo.');
        });
}



// Controles de navegação compartilhados pelas galerias.
(() => {
    const list = document.getElementById('videoItems');
    const panel = document.querySelector('.video-list');
    if (!list || !panel) return;

    const items = Array.from(list.querySelectorAll('li[data-video-src]'));
    const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR').replace(/\s+/g, ' ').trim();
    const searchBox = document.createElement('div');
    searchBox.className = 'gallery-search';
    const label = document.createElement('label');
    label.htmlFor = 'gallerySearch';
    label.textContent = 'Buscar nesta galeria';
    const input = document.createElement('input');
    input.id = 'gallerySearch';
    input.type = 'search';
    input.placeholder = 'Buscar vídeo ou lição';
    input.autocomplete = 'off';
    input.setAttribute('aria-controls', 'videoItems');
    const results = document.createElement('p');
    results.className = 'gallery-results';
    results.setAttribute('role', 'status');
    results.setAttribute('aria-live', 'polite');
    searchBox.append(label, input, results);
    panel.prepend(searchBox);

    const empty = document.createElement('p');
    empty.className = 'gallery-empty';
    empty.textContent = 'Nenhum vídeo encontrado.';
    empty.hidden = true;
    panel.append(empty);

    let heading = '', lesson = '';
    const searchable = new Map();
    const content = Array.from(list.querySelectorAll('h2, h5, li[data-video-src]'));
    for (const element of content) {
        if (element.tagName === 'H2') { heading = element.textContent; lesson = ''; }
        else if (element.tagName === 'H5') lesson = element.textContent;
        else searchable.set(element, normalize(`${heading} ${lesson} ${element.textContent}`));
    }

    for (const item of items) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'video-item';
        const text = document.createElement('span');
        // Move os nós originais, preservando o texto e sua formatação.
        while (item.firstChild) text.append(item.firstChild);
        button.append(text);
        item.append(button);
        item.addEventListener('click', () => {
            for (const other of items) other.querySelector('.video-item').removeAttribute('aria-current');
            button.setAttribute('aria-current', 'true');
            const video = document.querySelector('#videoContainer video');
            if (video) video.setAttribute('playsinline', '');
            if (window.matchMedia('(max-width: 760px)').matches) {
                document.querySelector('.video-player').scrollIntoView({
                    block: 'start',
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
                });
            }
        });
    }

    const filter = () => {
        const terms = normalize(input.value).split(' ').filter(Boolean);
        let visible = 0;
        for (const item of items) {
            item.hidden = !terms.every(term => searchable.get(item).includes(term));
            if (!item.hidden) visible++;
        }
        // Oculta somente os cabeçalhos cujos vídeos não aparecem no filtro.
        content.forEach((element, index) => {
            if (element.tagName !== 'H2' && element.tagName !== 'H5') return;
            let hasVisible = false;
            for (let i = index + 1; i < content.length; i++) {
                const next = content[i];
                if (next.tagName === 'H2' || (element.tagName === 'H5' && next.tagName === 'H5')) break;
                if (next.tagName === 'LI' && !next.hidden) hasVisible = true;
            }
            element.hidden = terms.length > 0 && !hasVisible;
        });
        results.textContent = terms.length ? `${visible} de ${items.length} vídeos` : `${items.length} vídeos`;
        empty.hidden = visible > 0;
        panel.scrollTop = 0;
    };
    input.addEventListener('input', filter);
    filter();

    const paths = {
        'botao-copiar': 'M8 8h12v12H8z M16 8V4H4v12h4',
        'botao-whatsapp': 'M20 11.5a8 8 0 0 1-8 8 9 9 0 0 1-4-.9L3 20l1.5-4.5A8 8 0 1 1 20 11.5Z M8 8c0 4 4 7 7 7',
        'botao-baixar': 'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5'
    };
    for (const [className, path] of Object.entries(paths)) {
        const button = document.querySelector(`.${className}`);
        if (!button) continue;
        const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        icon.classList.add('button-icon');
        icon.setAttribute('viewBox', '0 0 24 24');
        icon.setAttribute('fill', 'none');
        icon.setAttribute('stroke', 'currentColor');
        icon.setAttribute('stroke-width', '1.6');
        icon.setAttribute('stroke-linecap', 'round');
        icon.setAttribute('stroke-linejoin', 'round');
        icon.setAttribute('aria-hidden', 'true');
        icon.setAttribute('focusable', 'false');
        const shape = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        shape.setAttribute('d', path);
        icon.append(shape);
        button.prepend(icon);
    }
})();

// O botão já existe nos HTMLs; disponibiliza sua função no script ativo.
function enviarWhatsApp() {
    if (!window.currentVideoSrc) {
        alert('Nenhum vídeo selecionado.');
        return;
    }
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(window.currentVideoSrc)}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
}



// Vídeo e faixa de controles separados, inclusive em tela cheia.
(() => {
    const container = document.getElementById('videoContainer');
    if (!container) return;
    let seconds = 10;
    let currentVideo = null;
    let refreshFullscreen = () => {};
    const closeExpanded = () => {
        container.classList.remove('player-expanded');
        document.body.classList.remove('player-expanded-active');
        container.closest('.video-player')?.classList.remove('has-expanded-player');
    };
    const expandInWindow = () => {
        container.classList.add('player-expanded');
        document.body.classList.add('player-expanded-active');
        container.closest('.video-player')?.classList.add('has-expanded-player');
    };
    container.tabIndex = 0;
    container.setAttribute('aria-label', 'Player de vídeo');
    const paths = {
        play: 'M8 5v14l12-7Z', pause: 'M6 5h4v14H6z M14 5h4v14h-4z',
        back: 'M11 5v14L2 12z M22 5v14l-9-7z', next: 'M2 5v14l9-7z M13 5v14l9-7z',
        fullscreen: 'M3 9V3h6v2H5v4z M15 3h6v6h-2V5h-4z M21 15v6h-6v-2h4v-4z M9 21H3v-6h2v4h4z',
        exit: 'M3 7h4V3h2v6H3z M15 3h2v4h4v2h-6z M21 17h-4v4h-2v-6h6z M9 15v6H7v-4H3v-2z',
        volume: 'M3 9h4l5-4v14l-5-4H3Z M15 8a6 6 0 0 1 0 8l-1.4-1.4a4 4 0 0 0 0-5.2Z M18 5a10 10 0 0 1 0 14l-1.4-1.4a8 8 0 0 0 0-11.2Z',
        muted: 'M3 9h4l5-4v14l-5-4H3Z M16 8l3 3 3-3 1.4 1.4-3 3 3 3-1.4 1.4-3-3-3 3-1.4-1.4 3-3-3-3Z',
        settings: 'M10 2h4l1 3 3 1 3 3-2 3 1 3-3 3-3-1-3 2-3-2-3-2 1-3-2-3 2-3 3-1z M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8'
    };
    const icon = name => {
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('aria-hidden', 'true');
        svg.setAttribute('focusable', 'false');
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', paths[name]);
        path.setAttribute('fill-rule', 'evenodd');
        svg.append(path);
        return svg;
    };
    const formatTime = time => {
        const total = Math.max(0, Math.floor(Number.isFinite(time) ? time : 0));
        const h = Math.floor(total / 3600);
        const m = Math.floor(total / 60) % 60;
        const s = total % 60;
        return (h ? `${h}:${String(m).padStart(2, '0')}` : String(m)) + ':' + String(s).padStart(2, '0');
    };
    const mount = () => {
        const video = container.querySelector('video');
        if (!video || video === currentVideo) return;
        currentVideo = video;
        const ui = document.createElement('div');
        ui.className = 'player-controls';
        ui.setAttribute('role', 'group');
        ui.setAttribute('aria-label', 'Controles do vídeo');
        const makeButton = (label, symbol, action, className = '') => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = `player-control ${className}`;
            button.setAttribute('aria-label', label);
            button.title = label;
            button.append(icon(symbol));
            button.addEventListener('click', action);
            return button;
        };
        const details = document.createElement('details');
        details.className = 'player-options';
        const togglePlay = () => {
            if (video.paused) video.play().catch(error => console.error('Não foi possível reproduzir o vídeo:', error));
            else video.pause();
           
        };
        const ready = () => !video.error && video.readyState >= 1 && Number.isFinite(video.duration) && video.duration > 0;
        const intervalLabel = document.createElement('label');
        intervalLabel.className = 'player-seconds';
        const interval = document.createElement('input');
        interval.type = 'number';
        interval.min = '1'; interval.max = '3600'; interval.step = '1';
        interval.required = true; interval.value = String(seconds);
        interval.inputMode = 'numeric';
        interval.setAttribute('aria-label', 'Segundos para avançar e retroceder');
        interval.title = 'Escolha de 1 a 3600 segundos';
        const unit = document.createElement('span'); unit.textContent = 's';
        intervalLabel.append(interval, unit);
        const seek = direction => {
            if (!ready() || !interval.checkValidity()) return;
            video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + direction * interval.valueAsNumber));
           
        };
        const play = makeButton('Reproduzir', 'play', togglePlay);
        const playIcon = play.firstElementChild;
        const pauseIcon = icon('pause');
        pauseIcon.setAttribute('hidden', '');
        play.append(pauseIcon);
        const back = makeButton('Retroceder', 'back', () => seek(-1));
        const next = makeButton('Avançar', 'next', () => seek(1));
        const fullscreen = makeButton('Tela cheia', 'fullscreen', async () => {
            try {
                if (container.classList.contains('player-expanded')) closeExpanded();
                else if (document.fullscreenElement === container) await document.exitFullscreen();
                else if (container.requestFullscreen) await container.requestFullscreen();
                else expandInWindow();
            } catch { expandInWindow(); }
            refreshFullscreen();
           
        });
        refreshFullscreen = () => {
            const expanded = document.fullscreenElement === container || container.classList.contains('player-expanded');
            fullscreen.replaceChildren(icon(expanded ? 'exit' : 'fullscreen'));
            fullscreen.setAttribute('aria-label', expanded ? 'Sair da tela cheia' : 'Tela cheia');
            fullscreen.title = fullscreen.getAttribute('aria-label');
           
        };
        const progressRow = document.createElement('div'); progressRow.className = 'player-progress-row';
        const progress = document.createElement('input');
        progress.type = 'range'; progress.min = '0'; progress.max = '0'; progress.step = '.1'; progress.value = '0';
        progress.setAttribute('aria-label', 'Posição do vídeo');
        const progressTrack = document.createElement('div');
        progressTrack.className = 'player-progress-track';
        const preview = document.createElement('span');
        preview.className = 'player-time-preview';
        preview.setAttribute('role', 'tooltip');
        preview.setAttribute('aria-hidden', 'true');
        preview.hidden = true;
        progressTrack.append(progress, preview);
        const hidePreview = () => { preview.hidden = true; };
        const showPreview = (fraction, x) => {
            if (!ready()) { hidePreview(); return; }
            const width = progressTrack.getBoundingClientRect().width;
            if (width <= 0) return;
            preview.textContent = formatTime(video.duration * Math.max(0, Math.min(1, fraction)));
            preview.hidden = false;
            const half = Math.min(preview.getBoundingClientRect().width, width) / 2;
            preview.style.left = Math.max(half, Math.min(width - half, x)) + 'px';
        };
        progress.addEventListener('pointermove', event => {
            const rect = progress.getBoundingClientRect();
            // Desconta a metade do cursor nativo em cada extremidade da barra.
            const thumb = Math.min(16, rect.width);
            const fraction = (event.clientX - rect.left - thumb / 2) / Math.max(1, rect.width - thumb);
            showPreview(fraction, event.clientX - rect.left);
        });
        progress.addEventListener('pointerleave', hidePreview);
        progress.addEventListener('pointercancel', hidePreview);
        progress.addEventListener('blur', hidePreview);
        const showCurrentPreview = () => {
            const fraction = ready() ? Number(progress.value) / video.duration : 0;
            showPreview(fraction, progress.getBoundingClientRect().width * fraction);
        };
        progress.addEventListener('focus', showCurrentPreview);
        progress.addEventListener('input', () => { if (document.activeElement === progress) showCurrentPreview(); });
        const time = document.createElement('span'); time.className = 'player-time';
        const summary = document.createElement('summary');
        summary.setAttribute('aria-label', 'Velocidade'); summary.title = 'Velocidade';
        summary.append(icon('settings'));
        const options = document.createElement('div'); options.className = 'player-options-panel';
        const volumeLabel = document.createElement('label'); volumeLabel.className = 'player-volume-label';
        const volumeCaption = document.createElement('span'); volumeCaption.className = 'player-sr-only'; volumeCaption.textContent = 'Volume'; volumeLabel.append(volumeCaption);
        const volume = document.createElement('input'); volume.type = 'range'; volume.min = '0'; volume.max = '1'; volume.step = '.05'; volume.value = String(video.volume);
        let lastAudibleVolume = video.volume || 1;
        const mute = makeButton('Silenciar', 'volume', () => {
            if (video.muted || video.volume === 0) {
                video.muted = false;
                if (video.volume === 0) video.volume = lastAudibleVolume;
            } else video.muted = true;
        }, 'player-mute');
        const volumeIcon = mute.firstElementChild;
        const mutedIcon = icon('muted');
        mutedIcon.setAttribute('hidden', '');
        mute.append(mutedIcon);
        const volumeGroup = document.createElement('div'); volumeGroup.className = 'player-volume';
        volumeGroup.setAttribute('role', 'group'); volumeGroup.setAttribute('aria-label', 'Volume do vídeo');
        volumeGroup.append(mute, volumeLabel);
        volumeLabel.append(volume);
        const speedLabel = document.createElement('label'); speedLabel.textContent = 'Velocidade';
        const speed = document.createElement('select');
        for (const rate of [.5, .75, 1, 1.25, 1.5, 2]) {
            const option = document.createElement('option'); option.value = String(rate); option.textContent = `${rate}×`; option.selected = rate === 1; speed.append(option);
        }
        speedLabel.append(speed); options.append(speedLabel); details.append(summary, options);
        progressRow.append(progressTrack, volumeGroup, time, details);
        const main = document.createElement('div'); main.className = 'player-transport';
        const center = document.createElement('div'); center.className = 'player-center';
        center.append(back, play, next);
        fullscreen.classList.add('player-fullscreen');
        main.append(intervalLabel, center, fullscreen);
        ui.append(progressRow, main);
        const sync = () => {
            const canSeek = ready();
            const valid = interval.checkValidity();
            interval.setAttribute('aria-invalid', String(!valid));
            for (const button of [back, next]) button.disabled = !canSeek || !valid;
            const amount = valid ? interval.valueAsNumber : seconds;
            for (const button of [back]) { button.setAttribute('aria-label', `Retroceder ${amount} segundos`); button.title = button.getAttribute('aria-label'); }
            for (const button of [next]) { button.setAttribute('aria-label', `Avançar ${amount} segundos`); button.title = button.getAttribute('aria-label'); }
            progress.disabled = !canSeek;
            if (!canSeek) hidePreview();
            progress.max = String(canSeek ? video.duration : 0);
            progress.value = String(video.currentTime || 0);
            progress.setAttribute('aria-valuetext', formatTime(video.currentTime));
            time.textContent = `${formatTime(video.currentTime)} / ${formatTime(video.duration)}`;
            // Mantém os nós sob o ponteiro estáveis entre pointerdown e click.
            const playLabel = video.paused ? 'Reproduzir' : 'Pausar';
            if (play.getAttribute('aria-label') !== playLabel) {
                playIcon.toggleAttribute('hidden', !video.paused);
                pauseIcon.toggleAttribute('hidden', video.paused);
                play.setAttribute('aria-label', playLabel);
                play.title = playLabel;
            }
            volume.value = String(video.muted ? 0 : video.volume);
            const silent = video.muted || video.volume === 0;
            const muteLabel = silent ? 'Ativar som' : 'Silenciar';
            if (mute.getAttribute('aria-label') !== muteLabel) {
                volumeIcon.toggleAttribute('hidden', silent);
                mutedIcon.toggleAttribute('hidden', !silent);
                mute.setAttribute('aria-label', muteLabel);
                mute.title = muteLabel;
            }
            volume.setAttribute('aria-valuetext', Math.round(Number(volume.value) * 100) + '%');
            if (!video.muted && video.volume > 0) lastAudibleVolume = video.volume;
        };
        interval.addEventListener('input', () => { if (interval.checkValidity()) seconds = interval.valueAsNumber; sync(); });
        progress.addEventListener('input', () => { if (ready()) video.currentTime = Number(progress.value); });
        volume.addEventListener('input', () => { video.volume = Number(volume.value); video.muted = false; });
        speed.addEventListener('change', () => { video.playbackRate = Number(speed.value); });
        for (const button of [play, back, next, fullscreen]) {
            button.addEventListener('click', event => { if (event.detail > 0) button.blur(); });
        }
        for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'volumechange', 'emptied', 'error']) video.addEventListener(event, sync);
        for (const event of ['play', 'pause', 'ended']) video.addEventListener(event, () => { sync(); });
        video.addEventListener('click', togglePlay);
        video.controls = false;
        video.setAttribute('playsinline', '');
        const screen = document.createElement('div'); screen.className = 'player-screen';
        video.replaceWith(screen);
        screen.append(video);
        container.append(ui);
        sync(); refreshFullscreen();
    };
    // Um listener por vídeo evita acumular ações quando a aula é trocada.
    const observer = new MutationObserver(() => { mount(); });
    observer.observe(container, { childList: true });
    document.addEventListener('fullscreenchange', () => refreshFullscreen());
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && container.classList.contains('player-expanded')) {
            closeExpanded(); refreshFullscreen();
        }
    });
    container.addEventListener('keydown', event => {
        if (!currentVideo || ['INPUT', 'SELECT', 'BUTTON', 'SUMMARY'].includes(event.target.tagName)) return;
        if (event.key === 'Escape') return;
        const action = event.key === 'ArrowLeft' ? '.player-center button:first-child' : event.key === 'ArrowRight' ? '.player-center button:last-child' : null;
        if (action) { event.preventDefault(); container.querySelector(action)?.click(); }
    });
    mount();
})();
