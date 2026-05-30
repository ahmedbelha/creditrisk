package com.ahmed.creditrisk.service;

import com.ahmed.creditrisk.entity.Vehicle;
import com.ahmed.creditrisk.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.MalformedURLException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final Path carsBasePath;

    // Minimal SVG placeholder served when a vehicle has no image file
    private static final byte[] PLACEHOLDER_SVG = (
        "<svg xmlns='http://www.w3.org/2000/svg' width='640' height='360' viewBox='0 0 640 360'>" +
        "<rect width='640' height='360' fill='#f1f5f9'/>" +
        "<rect x='20' y='20' width='600' height='320' rx='12' fill='#e2e8f0'/>" +
        "<path d='M160 220 Q200 160 280 155 L360 155 Q440 160 480 220 Z' fill='#94a3b8'/>" +
        "<ellipse cx='220' cy='228' rx='38' ry='38' fill='#64748b'/>" +
        "<ellipse cx='220' cy='228' rx='22' ry='22' fill='#cbd5e1'/>" +
        "<ellipse cx='420' cy='228' rx='38' ry='38' fill='#64748b'/>" +
        "<ellipse cx='420' cy='228' rx='22' ry='22' fill='#cbd5e1'/>" +
        "<rect x='155' y='185' width='330' height='50' rx='6' fill='#94a3b8'/>" +
        "<rect x='170' y='195' width='130' height='30' rx='4' fill='#bfdbfe'/>" +
        "<rect x='340' y='195' width='130' height='30' rx='4' fill='#bfdbfe'/>" +
        "<text x='320' y='290' font-family='system-ui,sans-serif' font-size='14' fill='#94a3b8' text-anchor='middle'>No image available</text>" +
        "</svg>"
    ).getBytes(StandardCharsets.UTF_8);

    public VehicleService(VehicleRepository vehicleRepository,
                          @Value("${app.vehicle-images.path:uploads/cars}") String vehicleImagesPath) {
        this.vehicleRepository = vehicleRepository;

        // Resolve the configured path. If relative, anchor to user.dir so the
        // path is always absolute regardless of how the JVM is launched.
        Path configured = Paths.get(vehicleImagesPath);
        if (configured.isAbsolute()) {
            this.carsBasePath = configured.normalize();
        } else {
            this.carsBasePath = Paths.get(System.getProperty("user.dir"))
                                     .resolve(configured)
                                     .normalize();
        }

        System.out.println("[VehicleService] ============================================================");
        System.out.println("[VehicleService] app.vehicle-images.path (raw)  : " + vehicleImagesPath);
        System.out.println("[VehicleService] JVM user.dir                   : " + System.getProperty("user.dir"));
        System.out.println("[VehicleService] Resolved absolute base path    : " + this.carsBasePath);
        System.out.println("[VehicleService] Base path exists on disk       : " + Files.exists(this.carsBasePath));
        System.out.println("[VehicleService] Base path is a directory       : " + Files.isDirectory(this.carsBasePath));
        System.out.println("[VehicleService] ============================================================");
    }

    // -------------------------------------------------------------------------
    // Public API
    // -------------------------------------------------------------------------

    public Vehicle findVehicleById(Long id) {
        return vehicleRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND,
                        "Vehicle " + id + " not found"));
    }

    /**
     * Load the image for a vehicle.
     * Always returns a Resource — either the real JPEG/PNG or the SVG placeholder.
     * Never throws for missing files; only throws for security violations or DB misses.
     */
    public Resource loadVehicleImage(Long vehicleId) {
        // ── 1. Vehicle must exist ────────────────────────────────────────────
        Vehicle vehicle = findVehicleById(vehicleId);

        String brand    = vehicle.getBrand();
        String model    = vehicle.getModel();
        String fileName = vehicle.getImageUrl();

        System.out.println("[VehicleService] ── loadVehicleImage ──────────────────────────────────");
        System.out.println("[VehicleService] Vehicle ID   : " + vehicleId);
        System.out.println("[VehicleService] Brand/Model  : " + brand + " " + model);
        System.out.println("[VehicleService] imageUrl (DB): " + fileName);
        System.out.println("[VehicleService] Base path    : " + carsBasePath);

        // ── 2. imageUrl must be set in DB ────────────────────────────────────
        if (fileName == null || fileName.isBlank()) {
            System.out.println("[VehicleService] WARN  Vehicle has no image configured in database");
            System.out.println("[VehicleService]       → serving placeholder SVG");
            return placeholderSvg();
        }

        // ── 3. Filename must not contain path separators ─────────────────────
        if (fileName.contains("/") || fileName.contains("\\") || fileName.contains("..")) {
            System.out.println("[VehicleService] ERROR Invalid filename (path traversal chars): " + fileName);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image filename");
        }

        // ── 4. Resolve and validate the absolute path ────────────────────────
        Path imagePath = carsBasePath.resolve(fileName).normalize();

        if (!imagePath.startsWith(carsBasePath)) {
            System.out.println("[VehicleService] SECURITY Path traversal blocked: " + imagePath);
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid image path");
        }

        boolean exists     = Files.exists(imagePath);
        boolean isFile     = exists && Files.isRegularFile(imagePath);
        boolean isReadable = isFile  && Files.isReadable(imagePath);

        System.out.println("[VehicleService] Resolved path : " + imagePath);
        System.out.println("[VehicleService] exists        : " + exists);
        System.out.println("[VehicleService] isRegularFile : " + isFile);
        System.out.println("[VehicleService] isReadable    : " + isReadable);

        // ── 5. File must exist and be readable ───────────────────────────────
        if (!isReadable) {
            if (!exists) {
                System.out.println("[VehicleService] WARN  Image file missing on disk: " + imagePath);
            } else if (!isFile) {
                System.out.println("[VehicleService] WARN  Path exists but is not a regular file: " + imagePath);
            } else {
                System.out.println("[VehicleService] WARN  File exists but is not readable: " + imagePath);
            }
            System.out.println("[VehicleService]       → serving placeholder SVG");
            return placeholderSvg();
        }

        // ── 6. Serve the real image ──────────────────────────────────────────
        try {
            System.out.println("[VehicleService] OK    Serving real image: " + imagePath);
            return new UrlResource(imagePath.toUri());
        } catch (MalformedURLException e) {
            System.out.println("[VehicleService] ERROR MalformedURLException for " + imagePath + ": " + e.getMessage());
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to load image", e);
        }
    }

    /**
     * Debug report: for every vehicle in the DB, check whether its image file
     * is present and readable on disk.  Used by GET /api/vehicles/debug-images.
     */
    public List<Map<String, Object>> debugAllVehicleImages() {
        List<Vehicle> vehicles = vehicleRepository.findAll();
        List<Map<String, Object>> report = new ArrayList<>();

        System.out.println("[VehicleService] ── debugAllVehicleImages ──────────────────────────────");
        System.out.println("[VehicleService] Base path : " + carsBasePath);
        System.out.println("[VehicleService] Checking " + vehicles.size() + " vehicles …");

        for (Vehicle v : vehicles) {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id",    v.getId());
            row.put("brand", v.getBrand());
            row.put("model", v.getModel());

            String fileName = v.getImageUrl();
            row.put("imageUrl", fileName);

            if (fileName == null || fileName.isBlank()) {
                row.put("resolvedPath", null);
                row.put("fileExists",   false);
                row.put("isReadable",   false);
                row.put("status",       "NO_FILENAME_IN_DB");
                System.out.printf("[VehicleService]   [%3d] %-20s %-20s → NO_FILENAME_IN_DB%n",
                        v.getId(), v.getBrand(), v.getModel());
            } else {
                Path p = carsBasePath.resolve(fileName).normalize();
                boolean exists     = Files.exists(p);
                boolean isReadable = exists && Files.isRegularFile(p) && Files.isReadable(p);
                String  status     = isReadable ? "OK" : (exists ? "NOT_READABLE" : "FILE_MISSING");

                row.put("resolvedPath", p.toString());
                row.put("fileExists",   exists);
                row.put("isReadable",   isReadable);
                row.put("status",       status);

                System.out.printf("[VehicleService]   [%3d] %-20s %-20s %-30s → %s%n",
                        v.getId(), v.getBrand(), v.getModel(), fileName, status);
            }
            report.add(row);
        }

        long ok      = report.stream().filter(r -> "OK".equals(r.get("status"))).count();
        long missing = report.stream().filter(r -> "FILE_MISSING".equals(r.get("status"))).count();
        long noDB    = report.stream().filter(r -> "NO_FILENAME_IN_DB".equals(r.get("status"))).count();
        System.out.printf("[VehicleService] Summary → OK: %d | FILE_MISSING: %d | NO_FILENAME_IN_DB: %d%n",
                ok, missing, noDB);
        System.out.println("[VehicleService] ────────────────────────────────────────────────────────");

        return report;
    }

    public MediaType resolveMediaType(Resource resource) {
        return MediaTypeFactory.getMediaType(resource)
                .orElse(MediaType.APPLICATION_OCTET_STREAM);
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private ByteArrayResource placeholderSvg() {
        return new ByteArrayResource(PLACEHOLDER_SVG) {
            @Override public String getFilename() { return "placeholder.svg"; }
        };
    }
}
