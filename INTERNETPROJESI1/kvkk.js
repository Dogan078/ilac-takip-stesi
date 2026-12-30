document.addEventListener('DOMContentLoaded', function() {
    const dialog = document.querySelector('.kvkk-dialog');
    if (!dialog) return;

    document.querySelectorAll('[data-kvkk-open]').forEach(function(link) {
        link.addEventListener('click', function(event) {
            if (typeof dialog.showModal !== 'function') return;
            event.preventDefault();
            dialog.showModal();
        });
    });

    const closeButton = dialog.querySelector('.kvkk-dialog-close');
    if (closeButton) {
        closeButton.addEventListener('click', function() {
            dialog.close();
        });
    }

    dialog.addEventListener('click', function(event) {
        if (event.target === dialog) dialog.close();
    });
});
