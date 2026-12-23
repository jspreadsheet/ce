const { expect } = require('chai');

const jspreadsheet = require('../dist/index.js');

describe('Dropdown editor', () => {
    const createWorksheet = () => {
        return new Promise((resolve) => {
            const instance = jspreadsheet(root, {
                onload: () => resolve(instance[0]),
                worksheets: [
                    {
                        data: [['Left', 1, 'Right']],
                        columns: [
                            { type: 'text' },
                            {
                                type: 'dropdown',
                                source: [
                                    { id: 1, name: 'Open' },
                                    { id: 2, name: 'Closed' },
                                ],
                            },
                            { type: 'text' },
                        ],
                    },
                ],
            });
        });
    };

    const openDropdown = (worksheet) => {
        const cell = root.querySelector('td[data-x="1"][data-y="0"]');

        worksheet.updateSelectionFromCoords(1, 0, 1, 0);
        worksheet.openEditor(cell);

        return cell;
    };

    const pressKey = (which, shiftKey = false) => {
        document.body.dispatchEvent(new window.KeyboardEvent('keydown', { which, shiftKey, bubbles: true, cancelable: true }));
    };

    it('Tab keeps the selected value and moves to the next cell', async () => {
        const worksheet = await createWorksheet();
        const cell = openDropdown(worksheet);

        pressKey(9);

        expect(worksheet.getValue('B1')).to.equal(1);
        expect(cell.innerHTML).to.equal('Open');
        expect(cell.classList.contains('editor')).to.equal(false);
        expect(worksheet.selectedCell[0]).to.equal(2);
    });

    it('Shift+Tab keeps the selected value and moves to the previous cell', async () => {
        const worksheet = await createWorksheet();
        const cell = openDropdown(worksheet);

        pressKey(9, true);

        expect(worksheet.getValue('B1')).to.equal(1);
        expect(cell.innerHTML).to.equal('Open');
        expect(cell.classList.contains('editor')).to.equal(false);
        expect(worksheet.selectedCell[0]).to.equal(0);
    });

    it('Tab keeps the selected value when another spreadsheet was created before', async () => {
        openDropdown(await createWorksheet());
        pressKey(27);
        root.innerHTML = '';

        const worksheet = await createWorksheet();
        const cell = openDropdown(worksheet);

        pressKey(9);

        expect(worksheet.getValue('B1')).to.equal(1);
        expect(cell.innerHTML).to.equal('Open');
    });

    it('Tab selects the highlighted option', async () => {
        const worksheet = await createWorksheet();
        const cell = openDropdown(worksheet);

        pressKey(40);
        pressKey(9);

        expect(worksheet.getValue('B1')).to.equal('2');
        expect(cell.innerHTML).to.equal('Closed');
    });
});
