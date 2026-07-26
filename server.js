const express = require('express');
const app = express();

const port = 8080;

app.use(express.json()); // membaca body JSON

// data dummy array of object
const mahasiswa = [
    {
        Nama: "Feby Valentine Samosir",
        NIM: "2510511099",
        Jurusan: "Informatika"
    },
    {
        Nama: "Desi Wulan Sari",
        Jurusan: "Informatika"
    },
    {
        Nama: "Brigita Prisila",
        Jurusan: "Sains Data"
    }
];

app.use((req, res, next) => {
    console.log(`Ada request masuk pada method ${req.method}ke URL ${req.url}`);
    next(); // Wajib dipanggi agar request tidak loading terus
});


// route sederhana
app.get('/', (req, res) => {
    res.send('Selamat datang di server ini');
});


// Endpoint GET /mahasiswa
app.get('/mahasiswa', (req, res) => {
    res.json(mahasiswa);
});

// Endpoint GET /mahasiswa/:nim
app.get('/mahasiswa/:nim', (req, res) => {
    const nim = req.params.nim;
    
    const infoMhs = mahasiswa.find(
        mhs => mhs.NIM === nim
    );

    if (infoMhs) {
        return res.json(infoMhs);
    }

    res.json({
        message: "Mahasiswa tidak ditemukan!"
    });

});

// Endpoint POST
app.post('/mahasiswa', (req, res) => {
    const nama = req.body.nama;
    const nim = req.body.NIM;

    res.json({
        message: `Berhasil menambahkan mahasiswa baru bernama ${nama}`
    });
});

// menyalakan server
app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});




