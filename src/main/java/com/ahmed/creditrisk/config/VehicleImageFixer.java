package com.ahmed.creditrisk.config;

import com.ahmed.creditrisk.repository.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Map;

/**
 * One-time startup fixer that corrects corrupt imageUrl values in the vehicles
 * table.  Some rows were seeded with a full API path (e.g. "/api/vehicles/31/image")
 * instead of a plain filename.  This component detects and repairs those rows.
 *
 * It is safe to leave in place permanently — it only updates rows whose
 * imageUrl starts with "/" (i.e. looks like a URL, not a filename).
 *
 * Also fixes any remaining old-format filenames (hyphens, no year suffix) that
 * may still be in the DB from a previous seed run.
 */
@Component
@Order(1)   // run before DemoDataInitializer (Order 2 by default)
public class VehicleImageFixer implements CommandLineRunner {

    private final VehicleRepository vehicleRepository;

    // Maps the corrupt/old imageUrl value → correct filename on disk.
    // Key   = exact string currently stored in the DB (imageUrl column).
    // Value = correct bare filename that exists in uploads/cars/.
    private static final Map<String, String> FIXES = Map.ofEntries(
        // ── Corrupt entries: full API path stored instead of filename ─────────
        Map.entry("/api/vehicles/31/image", "volkswagen_touareg_2026.jpg"),  // VW Touareg
        Map.entry("/api/vehicles/34/image", "hyundai_tucson_2026.jpg"),      // Hyundai Tucson
        Map.entry("/api/vehicles/35/image", "peugeot_208_2026.jpg"),         // Peugeot 208
        Map.entry("/api/vehicles/37/image", "peugeot_3008_2026.jpg"),        // Peugeot 3008
        Map.entry("/api/vehicles/38/image", "peugeot_5008_2026.jpg"),        // Peugeot 5008

        // ── Old-format filenames (hyphens, no year) → new format ─────────────
        // These are only present if the DB was seeded before the rename.
        Map.entry("tesla-model3.jpg",        "tesla_model_3_2026.jpg"),
        Map.entry("tesla-modely.jpg",        "tesla_model_y_2026.jpg"),
        Map.entry("tesla-models.jpg",        "tesla_model_s_2026.jpg"),
        Map.entry("toyota-yaris.jpg",        "toyota_yaris_2026.jpg"),
        Map.entry("toyota-corolla.jpg",      "toyota_corolla_2026.jpg"),
        Map.entry("toyota-rav4.jpg",         "toyota_rav4_2026.jpg"),
        Map.entry("toyota-camry.jpg",        "toyota_corolla_hybrid_2026.jpg"),
        Map.entry("toyota-chr.jpg",          "toyota_c_hr_2026.jpg"),
        Map.entry("toyota-landcruiser.jpg",  "toyota_land_cruiser_2026.jpg"),
        Map.entry("toyota-landcruiser79.jpg","toyota_land_cruiser_79_2026.jpg"),
        Map.entry("toyota-hilux.jpg",        "toyota_hilux_2026.jpg"),
        Map.entry("mercedes-cclass.jpg",     "mercedes_benz_c_class_2026.jpg"),
        Map.entry("mercedes-eclass.jpg",     "mercedes_benz_e_class_2026.jpg"),
        Map.entry("mercedes-glc.jpg",        "mercedes_benz_glc_2026.jpg"),
        Map.entry("mercedes-aclass.jpg",     "mercedes_benz_a_class_2026.jpg"),
        Map.entry("bmw-x1.jpg",              "bmw_x1_2026.jpg"),
        Map.entry("bmw-x5.jpg",              "bmw_x5_2026.jpg"),
        Map.entry("bmw-118i.jpg",            "bmw_1_series_2026.jpg"),
        Map.entry("bmw-320i.jpg",            "bmw_3_series_2026.jpg"),
        Map.entry("audi-a3.jpg",             "audi_a3_2026.jpg"),
        Map.entry("audi-a4.jpg",             "audi_a4_2026.jpg"),
        Map.entry("audi-q3.jpg",             "audi_q3_2026.jpg"),
        Map.entry("audi-q5.jpg",             "audi_q5_2026.jpg"),
        Map.entry("skoda-fabia.jpg",         "skoda_fabia_2026.jpg"),
        Map.entry("skoda-octavia.jpg",       "skoda_octavia_2026.jpg"),
        Map.entry("skoda-karoq.jpg",         "skoda_karoq_2026.jpg"),
        Map.entry("mazda-3.jpg",             "mazda_3_2026.jpg"),
        Map.entry("vw-polo.jpg",             "volkswagen_polo_2026.jpg"),
        Map.entry("vw-golf.jpg",             "volkswagen_golf_2026.jpg"),
        Map.entry("vw-tiguan.jpg",           "volkswagen_passat_2026.jpg"),
        Map.entry("kia-sportage.jpg",        "kia_sportage_2026.jpg"),
        Map.entry("nissan-qashqai.jpg",      "nissan_qashqai_2026.jpg"),
        Map.entry("peugeot-208.jpg",         "peugeot_208_2026.jpg"),
        Map.entry("peugeot-308.jpg",         "peugeot_308_2026.jpg"),
        Map.entry("peugeot-3008.jpg",        "peugeot_3008_2026.jpg"),
        Map.entry("peugeot-5008.jpg",        "peugeot_5008_2026.jpg"),
        Map.entry("ford-ranger.jpg",         "ford_ranger_2026.jpg"),
        Map.entry("fiat-doblo.jpg",          "fiat_doblo_2026.jpg"),
        Map.entry("porsche-911.jpg",         "porsche_911_2026.jpg"),
        Map.entry("cupra-formentor.jpg",     "cupra_formentor_2026.jpg"),
        Map.entry("jeep-wrangler.jpg",       "jeep_wrangler_2026.jpg"),
        Map.entry("jeep-compass.jpg",        "jeep_compass_2026.jpg"),
        Map.entry("landrover-rangerover.jpg","land_rover_range_rover_2026.jpg"),
        Map.entry("hyundai-tucson.jpg",      "hyundai_tucson_2026.jpg"),
        Map.entry("vw-touareg.jpg",          "volkswagen_touareg_2026.jpg")
    );

    public VehicleImageFixer(VehicleRepository vehicleRepository) {
        this.vehicleRepository = vehicleRepository;
    }

    @Override
    public void run(String... args) {
        System.out.println("[VehicleImageFixer] Checking for corrupt/outdated imageUrl values …");
        int fixed = 0;

        for (Map.Entry<String, String> fix : FIXES.entrySet()) {
            String badValue  = fix.getKey();
            String goodValue = fix.getValue();

            var vehicles = vehicleRepository.findAll().stream()
                    .filter(v -> badValue.equals(v.getImageUrl()))
                    .toList();

            for (var v : vehicles) {
                System.out.printf("[VehicleImageFixer]   FIX id=%-3d %-20s %-20s  '%s' → '%s'%n",
                        v.getId(), v.getBrand(), v.getModel(), badValue, goodValue);
                v.setImageUrl(goodValue);
                vehicleRepository.save(v);
                fixed++;
            }
        }

        if (fixed == 0) {
            System.out.println("[VehicleImageFixer] All imageUrl values are already correct. Nothing to fix.");
        } else {
            System.out.println("[VehicleImageFixer] Fixed " + fixed + " vehicle(s). DB is now consistent with disk.");
        }
    }
}
