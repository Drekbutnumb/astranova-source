package com.astranova.launchsys.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Launch Scheduler API")
                        .version("1.0.0")
                        .description("Satellite Launch Management System - A comprehensive platform for scheduling " +
                                "and managing satellite launches with AI-powered optimization")
                        .contact(new Contact()
                                .name("AstraNova Launch Systems")
                                .email("api@astranova.space")
                                .url("https://astranova.space"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0.html")));
    }
}