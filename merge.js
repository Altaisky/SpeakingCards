function animateMerge(leftCard, rightCard, container, onDone) {
    const leftRect = leftCard.getBoundingClientRect();
    const rightRect = rightCard.getBoundingClientRect();

    const gap = rightRect.left - leftRect.right;

    leftCard.style.zIndex = '10';
    rightCard.style.zIndex = '10';
    leftCard.style.willChange = 'transform';
    rightCard.style.willChange = 'transform';

    const moveDuration = 0.5;
    const dissolveDuration = 0.45;
    const fadeDuration = 0.25;

    leftCard.style.transition = `transform ${moveDuration}s cubic-bezier(0.4, 0, 0.2, 1)`;
    rightCard.style.transition = `transform ${moveDuration}s cubic-bezier(0.4, 0, 0.2, 1)`;

    requestAnimationFrame(() => {
        leftCard.style.transform = `translateY(-50%) translateX(${gap / 2}px)`;
        rightCard.style.transform = `translateY(-50%) translateX(${-gap / 2}px)`;
    });

    const afterMove = moveDuration * 1000 + 50;

    setTimeout(() => {
        leftCard.style.transition = [
            `border-right-color ${dissolveDuration}s ease-in-out`,
            `border-top-right-radius ${dissolveDuration}s ease-in-out`,
            `border-bottom-right-radius ${dissolveDuration}s ease-in-out`,
            `box-shadow ${dissolveDuration}s ease-in-out`
        ].join(', ');
        rightCard.style.transition = [
            `border-left-color ${dissolveDuration}s ease-in-out`,
            `border-top-left-radius ${dissolveDuration}s ease-in-out`,
            `border-bottom-left-radius ${dissolveDuration}s ease-in-out`,
            `box-shadow ${dissolveDuration}s ease-in-out`
        ].join(', ');

        leftCard.style.borderRightColor = 'transparent';
        leftCard.style.borderTopRightRadius = '0';
        leftCard.style.borderBottomRightRadius = '0';
        leftCard.style.boxShadow = 'none';

        rightCard.style.borderLeftColor = 'transparent';
        rightCard.style.borderTopLeftRadius = '0';
        rightCard.style.borderBottomLeftRadius = '0';
        rightCard.style.boxShadow = 'none';
    }, afterMove);

    const afterDissolve = afterMove + dissolveDuration * 1000 + 50;

    setTimeout(() => {
        const combinedText = (leftCard.dataset.text || '') + (rightCard.dataset.text || '');
        const charWidth = 3.2;
        const padding = 1.2;
        const widthRem = combinedText.length * charWidth + padding * 2;

        const merged = document.createElement('div');
        merged.className = 'merge-card merged';
        merged.dataset.text = combinedText;
        merged.style.width = widthRem + 'rem';
        merged.style.height = '8rem';

        const span = document.createElement('span');
        span.className = 'merge-card-text';
        span.textContent = combinedText;
        merged.appendChild(span);

        merged.style.position = 'absolute';
        merged.style.left = '50%';
        merged.style.top = '50%';
        merged.style.transform = 'translate(-50%, -50%)';
        merged.style.opacity = '0';
        merged.style.transition = `opacity ${fadeDuration}s ease-in-out`;

        leftCard.remove();
        rightCard.remove();
        container.appendChild(merged);

        requestAnimationFrame(() => {
            merged.style.opacity = '1';
        });

        const afterFade = fadeDuration * 1000 + 50;
        setTimeout(() => {
            merged.style.transition = '';
            merged.style.opacity = '';
            if (onDone) onDone(merged);
        }, afterFade);
    }, afterDissolve);
}
