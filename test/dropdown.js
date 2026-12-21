const { expect } = require('chai');

const jspreadsheet = require('../dist/index.js');

function pressKey(key, which, shiftKey = false) {
    document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key, which, bubbles: true, cancelable: true, shiftKey }));
}

describe('Multiselect dropdown editor keyboard navigation', () => {
    for (const autocomplete of [false, true]) {
        for (const shiftKey of [false, true]) {
            it(`commits and moves ${shiftKey ? 'backward' : 'forward'} with autocomplete ${autocomplete ? 'on' : 'off'}`, async () => {
                const worksheet = await new Promise((resolve) => {
                    const [instance] = jspreadsheet(root, {
                        onload: () => resolve(instance),
                        worksheets: [
                            {
                                data: [['Left', 'a', 'Right']],
                                columns: [
                                    { type: 'text' },
                                    {
                                        type: 'dropdown',
                                        multiple: true,
                                        autocomplete,
                                        source: [
                                            { id: 'a', name: 'Alpha' },
                                            { id: 'b', name: 'Beta' },
                                        ],
                                    },
                                    { type: 'text' },
                                ],
                            },
                        ],
                    });
                });

                worksheet.updateSelectionFromCoords(1, 0, 1, 0);
                const cell = root.querySelector('td[data-x="1"][data-y="0"]');
                worksheet.openEditor(cell);
                expect(cell.contains(document.activeElement)).to.eq(true);

                pressKey('ArrowDown', 40);
                pressKey('ArrowDown', 40);
                pressKey('Enter', 13);
                expect(cell.classList.contains('editor')).to.eq(true);
                expect(worksheet.getValue('B1')).to.eq('a');

                pressKey('ArrowUp', 38);
                pressKey('Tab', 9, shiftKey);

                expect(cell.classList.contains('editor')).to.eq(false);
                expect(worksheet.getValue('B1')).to.eq('a;b');
                expect(worksheet.selectedCell[0]).to.eq(shiftKey ? 0 : 2);
            });
        }
    }
});
