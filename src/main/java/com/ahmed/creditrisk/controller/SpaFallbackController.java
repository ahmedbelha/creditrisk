package com.ahmed.creditrisk.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * SPA Fallback Controller - handles all non-API frontend routes
 * 
 * Routes /leasing, /loans, /workspace, /dashboard, /profile etc.
 * are forwarded to index.html for React Router to handle.
 * 
 * This controller is a catch-all for routes that are not:
 * - /api/** (REST API endpoints)
 * - /images/** (static images)
 * - /css/** (stylesheets)
 * - /js/** (scripts)
 * - /assets/** (other static assets)
 */
@Controller
public class SpaFallbackController {

    @GetMapping({ "/leasing", "/loans", "/workspace", "/dashboard", "/profile", "/admin", "/accounts", "/documents", "/notifications", "/settings", "/user/**" })
    public String forward() {
        return "forward:/index.html";
    }
}
