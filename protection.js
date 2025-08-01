
document.addEventListener('contextmenu', function(e) {
    e.preventDefault();
});


document.addEventListener('keydown', function(e) {
    if (
        
        e.key === 'F12' ||
        
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) ||
        
        (e.ctrlKey && e.key === 'U')
    ) {
        e.preventDefault();
        return false;
    }
});


const disableConsole = () => {
    try {
        
        const noop = () => {};
        const methods = [
            'log', 'debug', 'info', 'warn', 
            'error', 'assert', 'dir', 'dirxml',
            'group', 'groupEnd', 'time', 'timeEnd',
            'count', 'trace', 'profile', 'profileEnd'
        ];
        
        methods.forEach(method => {
            console[method] = noop;
        });

        
        console.clear();
    } catch (err) {}
};

 
const disableSourceView = () => {
    try {
        document.onkeydown = function(e) {
            if (e.ctrlKey && 
                (e.keyCode === 85 ||
                 e.keyCode === 83 || 
                 e.keyCode === 73 ||
                 e.keyCode === 123)) { 
                return false;
            }
        };
    } catch (err) {}
};


const disableDevTools = () => {
    try {
        setInterval(() => {
            const devtools = /./;
            devtools.toString = function() {
                disableConsole();
                return '';
            }
        }, 100);
    } catch (err) {}
};


const removeDebugInfo = () => {
    try {
        setTimeout(() => {
            const all = document.getElementsByTagName("*");
            for (let i = 0; i < all.length; i++) {
                all[i].removeAttribute("style");
                all[i].removeAttribute("id");
                all[i].removeAttribute("class");
            }
        }, 1000);
    } catch (err) {}
};


(() => {
    disableConsole();
    disableSourceView();
    disableDevTools();
  
})();