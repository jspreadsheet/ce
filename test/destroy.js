const { expect } = require('chai');
const jspreadsheet = require('../dist/index.js');

const createSpreadsheet = async () => {
    const element = document.createElement('div');
    root.appendChild(element);
    const listeners = new Map();
    const eventRoot = {
        addEventListener(type, handler) {
            listeners.set(type, handler);
        },
        removeEventListener(type, handler) {
            if (listeners.get(type) === handler) {
                listeners.delete(type);
            }
        },
    };

    await new Promise((resolve) => {
        jspreadsheet(element, {
            root: eventRoot,
            worksheets: [{ data: [[1]] }],
            onload: resolve,
        });
    });
    expect(listeners.has('touchmove')).to.equal(true);
    return { element, listeners };
};

describe('Destroy spreadsheets', () => {
    it('closes the context menu without clearing another active worksheet', async () => {
        const first = await createSpreadsheet();
        const second = await createSpreadsheet();
        const menu = first.element.spreadsheet.contextMenu.contextmenu;
        menu.open({ x: 0, y: 0 }, [{ title: 'Item' }]);
        expect(menu.isOpened()).to.equal(true);

        jspreadsheet.destroy(first.element);
        expect(menu.isOpened()).to.equal(false);
        expect(jspreadsheet.current.parent).to.equal(second.element.spreadsheet);
        jspreadsheet.destroy(second.element, true);
        expect(jspreadsheet.current).to.equal(null);
    });

    it('removes all root listeners when requested', async () => {
        const { element, listeners } = await createSpreadsheet();
        jspreadsheet.destroy(element, true);
        expect(listeners.size).to.equal(0);
    });

    it('destroys every spreadsheet and detaches handlers from each root', async () => {
        const first = await createSpreadsheet();
        const second = await createSpreadsheet();
        jspreadsheet.destroyAll();

        for (const { element, listeners } of [first, second]) {
            expect(element.spreadsheet).to.equal(null);
            expect(element.children.length).to.equal(0);
            expect(listeners.size).to.equal(0);
        }
    });
});
