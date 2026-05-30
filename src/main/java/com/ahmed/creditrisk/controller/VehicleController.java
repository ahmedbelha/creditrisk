package com.ahmed.creditrisk.controller;

import com.ahmed.creditrisk.service.VehicleService;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
public class VehicleController {

    private final VehicleService vehicleService;

    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    // ── Image endpoint ────────────────────────────────────────────────────────
    // Mapped at /vehicles/{id}/image (no /api prefix).
    // SecurityConfig already permits GET /vehicles/*/image without auth.
    @GetMapping("/vehicles/{id}/image")
    public ResponseEntity<Resource> getVehicleImage(@PathVariable("id") Long id) {
        System.out.println("[VehicleController] GET /vehicles/" + id + "/image");
        Resource resource  = vehicleService.loadVehicleImage(id);
        MediaType mediaType = vehicleService.resolveMediaType(resource);
        System.out.println("[VehicleController] → " + resource.getFilename() + "  type=" + mediaType);
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(1, TimeUnit.HOURS).cachePublic())
                .contentType(mediaType)
                .body(resource);
    }

    // ── Debug endpoint ────────────────────────────────────────────────────────
    // GET /api/vehicles/debug-images
    // Returns a JSON array with one entry per vehicle showing:
    //   id, brand, model, imageUrl (DB value), resolvedPath, fileExists,
    //   isReadable, status  (OK | FILE_MISSING | NO_FILENAME_IN_DB | NOT_READABLE)
    //
    // Remove or secure this endpoint before going to production.
    @GetMapping("/api/vehicles/debug-images")
    public ResponseEntity<List<Map<String, Object>>> debugImages() {
        System.out.println("[VehicleController] GET /api/vehicles/debug-images");
        List<Map<String, Object>> report = vehicleService.debugAllVehicleImages();
        return ResponseEntity.ok(report);
    }
}
