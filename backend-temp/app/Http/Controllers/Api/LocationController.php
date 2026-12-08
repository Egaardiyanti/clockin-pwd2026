<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Location;
use Illuminate\Http\Request;

class LocationController extends Controller
{
    // Menampilkan semua lokasi
    public function index()
    {
        $locations = Location::all();

        return response()->json([
            'success' => true,
            'data' => $locations
        ], 200);
    }

    // Menambahkan lokasi
    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_lokasi' => 'required|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius' => 'required|integer|min:1'
        ]);

        $location = Location::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil ditambahkan.',
            'data' => $location
        ], 201);
    }

    // Menampilkan detail lokasi
    public function show(Location $location)
    {
        return response()->json([
            'success' => true,
            'data' => $location
        ], 200);
    }

    // Memperbarui lokasi
    public function update(Request $request, Location $location)
    {
        $validated = $request->validate([
            'nama_lokasi' => 'required|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'radius' => 'required|integer|min:1'
        ]);

        $location->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil diperbarui.',
            'data' => $location
        ], 200);
    }

    // Menghapus lokasi
    public function destroy(Location $location)
    {
        $location->delete();

        return response()->json([
            'success' => true,
            'message' => 'Lokasi berhasil dihapus.'
        ], 200);
    }
}
