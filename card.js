function createCard(text) {
    const card = document.createElement('div');
    card.className = 'merge-card';
    card.dataset.text = text;

    const charWidth = 3.2;
    const padding = 1.2;
    const widthRem = text.length * charWidth + padding * 2;

    card.style.width = widthRem + 'rem';
    card.style.height = '8rem';

    const span = document.createElement('span');
    span.className = 'merge-card-text';
    span.textContent = text;
    card.appendChild(span);

    return card;
}

function getCardWidthRem(text) {
    const charWidth = 3.2;
    const padding = 1.2;
    return text.length * charWidth + padding * 2;
}
