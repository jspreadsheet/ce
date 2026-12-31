const { expect } = require('chai');

const jspreadsheet = require('../dist/index.js');

global.document.execCommand = function execCommandMock() {};

const fixtureData = () => [
    ['Mazda', 2001, 2000, 1],
    ['Peugeot', 2010, 5000, '=B2+C2'],
    ['Honda Fit', 2009, 3000, '=B3+C3'],
    ['Honda CRV', 2010, 6000, '=B4+C4'],
];

describe('Paste', () => {
    it('no expand', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\t0-2\t0-3\n1-0\t1-1\t1-2\t1-3\n2-0\t2-1\t2-2\t2-3\n3-0\t3-1\t3-2\t3-3';
        sheet.updateSelectionFromCoords(0, 0, 0, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['0-0', '0-1', '0-2', '0-3'],
            ['1-0', '1-1', '1-2', '1-3'],
            ['2-0', '2-1', '2-2', '2-3'],
            ['3-0', '3-1', '3-2', '3-3'],
        ]);
    });

    it('expand', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\t0-2\t0-3\n1-0\t1-1\t1-2\t1-3\n2-0\t2-1\t2-2\t2-3\n3-0\t3-1\t3-2\t3-3';
        sheet.updateSelectionFromCoords(3, 3, 3, 3);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['Mazda', 2001, 2000, 1, '', '', ''],
            ['Peugeot', 2010, 5000, '=B2+C2', '', '', ''],
            ['Honda Fit', 2009, 3000, '=B3+C3', '', '', ''],
            ['Honda CRV', 2010, 6000, '0-0', '0-1', '0-2', '0-3'],
            ['', '', '', '1-0', '1-1', '1-2', '1-3'],
            ['', '', '', '2-0', '2-1', '2-2', '2-3'],
            ['', '', '', '3-0', '3-1', '3-2', '3-3'],
        ]);
    });

    it('repeat horizontal', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1';
        sheet.updateSelectionFromCoords(0, 0, 4, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['0-0', '0-1', '0-0', '0-1'],
            ['Peugeot', 2010, 5000, '=B2+C2'],
            ['Honda Fit', 2009, 3000, '=B3+C3'],
            ['Honda CRV', 2010, 6000, '=B4+C4'],
        ]);
    });

    it('repeat vertical', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\n1-0';
        sheet.updateSelectionFromCoords(0, 0, 0, 4);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['0-0', 2001, 2000, 1],
            ['1-0', 2010, 5000, '=B2+C2'],
            ['0-0', 2009, 3000, '=B3+C3'],
            ['1-0', 2010, 6000, '=B4+C4'],
        ]);
    });

    it('repeat rectangle', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\n1-0\t1-1';
        sheet.updateSelectionFromCoords(1, 0, 1, 3);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['Mazda', '0-0', '0-1', 1],
            ['Peugeot', '1-0', '1-1', '=B2+C2'],
            ['Honda Fit', '0-0', '0-1', '=B3+C3'],
            ['Honda CRV', '1-0', '1-1', '=B4+C4'],
        ]);
    });

    it('skip hidden column', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    columns: [
                        { type: 'text' },
                        { type: 'text' },
                        { type: 'hidden' }, // paste is skipped.
                        { type: 'text' },
                    ],
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\n1-0\t1-1';
        sheet.updateSelectionFromCoords(1, 0, 1, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['Mazda', '0-0', 2000, '0-1'],
            ['Peugeot', '1-0', 5000, '1-1'],
            ['Honda Fit', 2009, 3000, '=B3+C3'],
            ['Honda CRV', 2010, 6000, '=B4+C4'],
        ]);
    });

    it('skip hidden row', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\n1-0\t1-1';
        sheet.hideRow(1);
        sheet.updateSelectionFromCoords(1, 0, 1, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['Mazda', '0-0', '0-1', 1],
            ['Peugeot', 2010, 5000, '=B2+C2'],
            ['Honda Fit', '1-0', '1-1', '=B3+C3'],
            ['Honda CRV', 2010, 6000, '=B4+C4'],
        ]);
    });

    it('repeats a cell over filtered rows without appending extra rows', () => {
        const cars = ['BMW', 'Ford', 'BMW', 'Mazda', 'Volvo', 'BMW', 'Suzuki'];
        const sheet = jspreadsheet(root, {
            worksheets: [{ filters: true, data: cars.map((car) => [car]) }],
        })[0];

        sheet.openFilter(0);
        const dropdown = root.querySelector('.jss_column_filter > div').dropdown;
        dropdown.setValue(['BMW']);
        dropdown.close();
        sheet.updateSelectionFromCoords(0, 0, 0, 5);
        expect(sheet.getSelectedRows(true)).to.eql([0, 2, 5]);

        sheet.paste(0, 0, 'Honda');
        sheet.resetFilters();
        expect(sheet.getData()).to.eql([['Honda'], ['Ford'], ['Honda'], ['Mazda'], ['Volvo'], ['Honda'], ['Suzuki']]);

        sheet.undo();
        expect(sheet.getData()).to.eql(cars.map((car) => [car]));
    });

    it('repeats a block when it fits the visible rows of the selection', () => {
        const sheet = jspreadsheet(root, {
            worksheets: [{ minDimensions: [2, 5] }],
        })[0];
        sheet.hideRow(1);
        sheet.updateSelectionFromCoords(0, 0, 1, 4);
        sheet.paste(0, 0, 'A\tB\nC\tD');

        expect(sheet.getData()).to.eql([
            ['A', 'B'],
            ['', ''],
            ['C', 'D'],
            ['A', 'B'],
            ['C', 'D'],
        ]);
    });

    it('keeps an explicit paste target even when the first selected row is hidden', () => {
        const sheet = jspreadsheet(root, { worksheets: [{ minDimensions: [2, 3] }] })[0];
        sheet.hideRow(0);
        sheet.updateSelectionFromCoords(1, 0, 1, 2);
        sheet.paste(1, 0, 'Honda');

        expect(sheet.getColumnData(1)).to.eql(['Honda', 'Honda', 'Honda']);
    });

    it('skips hidden rows after an explicit single-cell target without inserting extra rows', () => {
        const sheet = jspreadsheet(root, { worksheets: [{ minDimensions: [1, 3] }] })[0];
        sheet.hideRow([0, 1]);
        sheet.updateSelectionFromCoords(0, 0, 0, 0);
        sheet.paste(0, 0, 'X\nY');

        expect(sheet.getColumnData(0)).to.eql(['X', '', 'Y']);
    });

    const createClipboardSheet = async (options) => {
        const workbook = await new Promise((onload) => {
            jspreadsheet(root, { worksheets: [options], onload });
        });
        return workbook.worksheets[0];
    };

    const pasteFromClipboard = (text) => {
        const event = new window.Event('paste');
        event.clipboardData = { getData: () => text };
        document.dispatchEvent(event);
    };

    it('ignores clipboard pastes when every selected row is hidden', async () => {
        const sheet = await createClipboardSheet({ data: [['A'], ['B']] });
        sheet.hideRow([0, 1]);
        sheet.updateSelectionFromCoords(0, null, 0, null);
        pasteFromClipboard('X');

        expect(sheet.getColumnData(0)).to.eql(['A', 'B']);
        expect(sheet.history).to.be.empty;
    });

    for (const [name, selection] of [
        ['a whole column', [1, null, 1, null]],
        ['a bottom-up selection', [1, 5, 1, 1]],
    ]) {
        it(`pastes a styled block into the visible rows of ${name}`, async () => {
            const sheet = await createClipboardSheet({ data: [['X'], ['Y']], minDimensions: [2, 7] });
            sheet.setStyle('A1', 'borderColor', 'red');
            sheet.setStyle('A2', 'borderColor', 'blue');
            sheet.updateSelectionFromCoords(0, 0, 0, 1);
            sheet.copy();
            sheet.hideRow([0, 3, 6]);
            sheet.updateSelectionFromCoords(...selection);

            pasteFromClipboard(sheet.data);

            const expected = ['', 'X', 'Y', '', 'X', 'Y', ''];
            expect(sheet.getColumnData(1)).to.eql(expected);
            expect(sheet.getStyle('B1', 'borderColor')).to.equal('');
            expect(sheet.getStyle('B5', 'borderColor')).to.equal('red');
            expect(sheet.getStyle('B6', 'borderColor')).to.equal('blue');
            sheet.undo();
            expect(sheet.getColumnData(1)).to.eql(Array(7).fill(''));
            expect(sheet.getStyle('B6', 'borderColor')).to.equal('');
            sheet.redo();
            expect(sheet.getColumnData(1)).to.eql(expected);
            expect(sheet.getStyle('B6', 'borderColor')).to.equal('blue');
        });
    }

    it('see https://github.com/jspreadsheet/ce/pull/1717#issuecomment-2576060698', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    minDimensions: [4, 4],
                    data: [
                        [1, 2],
                        [3, 4],
                    ],
                },
            ],
        })[0];

        sheet.updateSelectionFromCoords(0, 0, 1, 1);
        sheet.copy();
        sheet.hideRow(0);
        sheet.hideColumn(0);
        sheet.updateSelectionFromCoords(2, 2, 2, 2);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], sheet.data);

        expect(sheet.getData()).to.eql([
            [1, 2, '', ''],
            [3, 4, '', ''],
            ['', '', '1', '2'],
            ['', '', '3', '4'],
        ]);
    });

    it('see https://github.com/jspreadsheet/ce/pull/1717#issuecomment-2580087207', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    minDimensions: [10, 4],
                    data: [
                        [1, 2, 3],
                        [4, 5, 6],
                    ],
                },
            ],
        })[0];

        sheet.updateSelectionFromCoords(0, 0, 2, 1);
        sheet.copy();
        sheet.hideColumn(8);
        sheet.hideColumn(9);
        sheet.hideRow(3);
        sheet.updateSelectionFromCoords(7, 2, 7, 2);
        expect(sheet.getData()).to.eql([
            [1, 2, 3, '', '', '', '', '', '', ''],
            [4, 5, 6, '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', '', '', ''],
        ]);

        sheet.paste(7, 2, sheet.data);

        expect(sheet.getData()).to.eql([
            [1, 2, 3, '', '', '', '', '', '', '', '', ''],
            [4, 5, 6, '', '', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', '1', '', '', '2', '3'],
            ['', '', '', '', '', '', '', '', '', '', '', ''],
            ['', '', '', '', '', '', '', '4', '', '', '5', '6'],
        ]);
    });

    it('large data paste', () => {
        let count = {};
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
            onevent: (event) => {
                count[event] = (count[event] ?? 0) + 1;
            },
        })[0];

        const pasteText = new Array(1000)
            .fill(0)
            .map((v, i) =>
                new Array(20)
                    .fill(0)
                    .map((v2, i2) => `${i}-${i2}`)
                    .join('\t')
            )
            .join('\n');
        sheet.updateSelectionFromCoords(3, 3, 3, 3);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);
        expect(count.onbeforechange).to.eql(20000);
        expect(count.onbeforeinsertcolumn).to.eql(1);
        expect(count.onbeforeinsertrow).to.eql(1);
        expect(count.onchange).to.eql(20000);
        expect(count.oninsertcolumn).to.eql(1);
        expect(count.oninsertrow).to.eql(1);
        expect(count.onselection).to.eql(3);
    }).timeout(10 * 1000);

    it('expand with hidden cells', () => {
        let count = {};
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    columns: [
                        { type: 'text' },
                        { type: 'text' },
                        { type: 'hidden' }, // paste is skipped.
                        { type: 'text' },
                    ],
                    data: fixtureData(),
                },
            ],
            onevent: (event) => {
                count[event] = (count[event] ?? 0) + 1;
            },
        })[0];

        const pasteText = '0-0\t0-1\t0-2\t0-3\n1-0\t1-1\t1-2\t1-3\n2-0\t2-1\t2-2\t2-3\n3-0\t3-1\t3-2\t3-3';
        sheet.hideRow(2);
        sheet.updateSelectionFromCoords(1, 1, 1, 1);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);
        expect(sheet.getData()).to.eql([
            ['Mazda', 2001, 2000, 1, '', ''],
            ['Peugeot', '0-0', 5000, '0-1', '0-2', '0-3'],
            ['Honda Fit', 2009, 3000, '=B3+C3', '', ''],
            ['Honda CRV', '1-0', 6000, '1-1', '1-2', '1-3'],
            ['', '2-0', '', '2-1', '2-2', '2-3'],
            ['', '3-0', '', '3-1', '3-2', '3-3'],
        ]);
        expect(count.onbeforeinsertcolumn).to.eql(1);
        expect(count.onbeforeinsertrow).to.eql(1);
    }).timeout(10 * 1000);

    it('copy and paste with style', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        sheet.setStyle('A1', 'color', 'red');
        sheet.updateSelectionFromCoords(0, 0, 1, 1);
        sheet.copy();
        sheet.paste(2, 2, sheet.data);
        expect(sheet.getData()).to.eql([
            ['Mazda', 2001, 2000, 1],
            ['Peugeot', 2010, 5000, '=B2+C2'],
            ['Honda Fit', 2009, 'Mazda', '2001'],
            ['Honda CRV', 2010, 'Peugeot', '2010'],
        ]);
        expect(sheet.getStyle('A1', 'color')).to.eql('red');
        expect(sheet.getStyle('C3', 'color')).to.eql('red');
    });

    it('copy and repeat paste with style', () => {
        global.document.execCommand = function execCommandMock() {};

        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        sheet.setStyle('A1', 'color', 'red');
        sheet.updateSelectionFromCoords(0, 0, 1, 0);
        sheet.copy();
        sheet.updateSelectionFromCoords(0, 2, 4, 4);
        sheet.paste(0, 2, sheet.data);
        expect(sheet.getData()).to.eql([
            ['Mazda', 2001, 2000, 1],
            ['Peugeot', 2010, 5000, '=B2+C2'],
            ['Mazda', '2001', 'Mazda', '2001'],
            ['Mazda', '2001', 'Mazda', '2001'],
        ]);
        //
        expect(sheet.getStyle('A1', 'color')).to.eql('red');
        //
        expect(sheet.getStyle('A3', 'color')).to.eql('red');
        expect(sheet.getStyle('B3', 'color')).to.eql('');
        expect(sheet.getStyle('C3', 'color')).to.eql('red');
        expect(sheet.getStyle('D3', 'color')).to.eql('');
        //
        expect(sheet.getStyle('A4', 'color')).to.eql('red');
        expect(sheet.getStyle('B4', 'color')).to.eql('');
        expect(sheet.getStyle('C4', 'color')).to.eql('red');
        expect(sheet.getStyle('D4', 'color')).to.eql('');
    });

    it('copy and paste to another sheet', async () => {
        global.document.execCommand = function execCommandMock() {};

        let isLoaded = false;
        let sheets = jspreadsheet(root, {
            tabs: true,
            worksheets: [
                {
                    data: fixtureData(),
                    worksheetName: 'Sheet1',
                },
                {
                    data: fixtureData(),
                    worksheetName: 'Sheet2',
                },
            ],
            onload: () => {
                isLoaded = true;
            },
        });

        const awaitLoop = (resolve) => {
            setTimeout(() => {
                if (isLoaded) {
                    resolve();
                } else {
                    resolve(awaitLoop);
                }
            }, 100);
        };
        // NOTE: jpreadsheet constructor is acutally async. So it waits for load events in await.
        await new Promise(awaitLoop);

        const from = sheets[0];
        from.setStyle('A1', 'color', 'red');
        from.updateSelectionFromCoords(0, 0, 1, 0);
        from.copy();
        const to = sheets[1];
        to.updateSelectionFromCoords(0, 2, 4, 4);
        to.paste(0, 2, from.data);
        expect(to.getData()).to.eql([
            ['Mazda', 2001, 2000, 1],
            ['Peugeot', 2010, 5000, '=B2+C2'],
            ['Mazda', '2001', 'Mazda', '2001'],
            ['Mazda', '2001', 'Mazda', '2001'],
        ]);
    });

    it('fix - u0000 is pasted, when the last cell ends in a tab', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t0-1\t0-2\t0-3\n1-0\t1-1\t1-2\t1-3\n2-0\t2-1\t2-2\t2-3\n3-0\t3-1\t3-2\t';
        sheet.updateSelectionFromCoords(0, 0, 0, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['0-0', '0-1', '0-2', '0-3'],
            ['1-0', '1-1', '1-2', '1-3'],
            ['2-0', '2-1', '2-2', '2-3'],
            ['3-0', '3-1', '3-2', ''],
        ]);
    });

    it('paste lacked columns data', () => {
        let sheet = jspreadsheet(root, {
            worksheets: [
                {
                    data: fixtureData(),
                },
            ],
        })[0];

        const pasteText = '0-0\t\n' + '1-0\t1-1\t1-2\t1-3\n' + '2-0\n' + '3-0\t3-1\t3-2\t';
        sheet.updateSelectionFromCoords(0, 0, 0, 0);
        sheet.paste(sheet.selectedCell[0], sheet.selectedCell[1], pasteText);

        expect(sheet.getData()).to.eql([
            ['0-0', '', '', ''],
            ['1-0', '1-1', '1-2', '1-3'],
            ['2-0', '', '', ''],
            ['3-0', '3-1', '3-2', ''],
        ]);
    });
});
