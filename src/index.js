const express = require("express");
const db = require("./db/db");
const { mahasiswaTable } = require("./db/schema");
const { eq } = require("drizzle-orm");
require("dotenv").config();

const app = express();

const port = process.env.PORT || 8080;

// Middleware agar server dapat membaca JSON body
app.use(express.json());

// Middleware logger
app.use((req, res, next) => {
    console.log(`Ada request masuk pada method ${req.method} ke URL ${req.url}`);
    next(); // Wajib dipanggil agar request tidak loading terus
});

// route sederhana
app.get("/", (req, res) => {
    res.send("Selamat datang di server ini");
});

// 4. Ubah data pendaftar mahasiswa/KSM yang sebelumnya berbentuk array
// menjadi tabel database sungguhan lewat definisi schema Drizzle

// Endpoint GET /mahasiswa
app.get("/mahasiswa", async (req, res) => {
    try {

        const dataMahasiswa = await db.select().from(mahasiswaTable);

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil data mahasiswa",
            data: dataMahasiswa
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
});

// Endpoint GET /mahasiswa/:nim
app.get("/mahasiswa/:nim", async (req, res) => {

    try {

        const { nim } = req.params;

        const dataMahasiswa = await db.select().from(mahasiswaTable).where(eq(mahasiswaTable.nim, nim));

        if (dataMahasiswa.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Mahasiswa tidak ditemukan"
            });
        }

        res.status(200).json({
            success: true,
            message: "Berhasil mengambil data mahasiswa",
            data: dataMahasiswa[0]
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

});

// 5. Pada rute POST /mahasiswa, implementasikan ketentuan validasi berikut:
/*
● Nama tidak boleh kosong dan minimal berisi 3 karakter.
● NIM harus diisi dan wajib berupa string angka.
● Umur harus diisi, berupa angka, dan tidak boleh kurang dari 15 tahun.
*/

// Endpoint POST /mahasiswa
app.post("/mahasiswa", async (req, res) => {

    try {

        const { nama, nim, umur, jurusan } = req.body;

        // Request validation
        if (!nama || !nim || !umur || !jurusan) {
            return res.status(400).json({
                success: false,
                message: "Semua field harus diisi"
            });
        }

        // - Validasi Nama
        if (typeof nama !== "string" || nama.trim().length < 3) {
            return res.status(400).json({
                success: false,
                message: "Nama harus berupa string dan minimal 3 karakter"
            });
        }

        // - Validasi NIM
        if (typeof nim !== "string" || isNaN(nim) || nim.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "NIM harus berupa string yang hanya berisi angka"
            });
        }

        // - Validasi Umur
        if (typeof umur !== "number" || umur < 15) {
            return res.status(400).json({
                success: false,
                message: "Umur harus berupa angka dan minimal 15 tahun!"
            });
        }

        // Insert ke database
        const [mahasiswaBaru] = await db
            .insert(mahasiswaTable)
            .values({
                nama,
                nim,
                umur,
                jurusan
            })
            .returning();

        res.status(201).json({
            success: true,
            message: `Berhasil menambahkan mahasiswa baru bernama ${nama}`,
            data: mahasiswaBaru
        });

    } catch (error) {

        // Handling error, jika NIM duplikat
        if (error.code === "23505") {
            return res.status(400).json({
                success: false,
                message: "NIM sudah terdaftar, silakan gunakan NIM lain"
            });
        }

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }

});

// menyalakan server
app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
});