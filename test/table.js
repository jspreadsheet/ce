const { expect } = require('chai');

const jspreadsheet = require('../dist/index.js');

describe('Import an HTML table', () => {
    function parse(rows, options) {
        const table = document.createElement('table');
        table.innerHTML = '<tbody>' + rows + '</tbody>';

        return jspreadsheet.helpers.createFromTable(table, options);
    }

    it('keeps the value after a merged cell in its own column', () => {
        const result = parse('<tr><td>Item</td><td>Size</td><td>Qty</td><td>Price</td></tr><tr><td colspan="3">Total</td><td>25</td></tr>');

        expect(result.data[1]).to.eql(['Total', '', '', '25']);
        expect(result.mergeCells).to.eql({ A2: [3, 1] });
    });

    it('positions merges, formulas and formatting after a span when the first row supplies the headers', () => {
        const result = parse(
            '<tr><th>A</th><th>B</th><th>C</th><th>D</th></tr>' +
                '<tr><td colspan="2" rowspan="2">Group</td><td colspan="2">Units</td></tr>' +
                '<tr style="height: 24px"><td>3</td><td class="total" style="color: red;" data-formula="C2*2"></td></tr>' +
                '<tr><td>Next</td><td>1</td><td>2</td><td>3</td></tr>',
            { parseTableFirstRowAsHeader: true }
        );

        expect(result.data).to.eql([
            ['Group', '', 'Units', ''],
            ['', '', '3', '=C2*2'],
            ['Next', '1', '2', '3'],
        ]);
        expect(result.mergeCells).to.eql({ A1: [2, 2], C1: [2, 1] });
        expect(result.classes).to.eql({ D2: 'total' });
        expect(result.style).to.eql({ D2: 'color: red;' });
        expect(result.rows).to.eql({ 1: { height: '24px' } });
    });

    it('does not duplicate the hidden cells of a Jspreadsheet merge', () => {
        const result = parse('<tr><td colspan="2" data-merged="true">Item</td><td style="display: none"></td><td>Value</td></tr>');

        expect(result.data).to.eql([['Item', '', 'Value']]);
        expect(result.mergeCells).to.eql({ A1: [2, 1] });
    });

    it('keeps placeholders at the end of a row covered by a previous merge', () => {
        const result = parse('<tr><td>Item</td><td rowspan="2">Shared</td></tr><tr><td>Next</td></tr>');

        expect(result.data).to.eql([
            ['Item', 'Shared'],
            ['Next', ''],
        ]);
        expect(result.mergeCells).to.eql({ B1: [1, 2] });
    });
});
