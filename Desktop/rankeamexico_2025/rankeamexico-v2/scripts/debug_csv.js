const fs = require('fs');
const csv = require('csv-parser');

const museums = [];
fs.createReadStream('originalposts/museos_busqueda_adicional.csv')
    .pipe(csv())
    .on('headers', (headers) => {
        console.log('CSV Headers:', headers);
    })
    .on('data', (row) => {
        museums.push(row);
        if (museums.length === 1) {
            console.log('First row keys:', Object.keys(row));
            console.log('First museum:', row.Museo, '|', row.Estado);
        }
    })
    .on('end', () => {
        console.log(`\nTotal museums read: ${museums.length}`);
    });
