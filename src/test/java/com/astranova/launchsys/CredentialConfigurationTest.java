package com.astranova.launchsys;

import org.junit.jupiter.api.Test;
import org.springframework.core.env.PropertiesPropertySource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.support.PropertiesLoaderUtils;
import org.springframework.mock.env.MockEnvironment;

import java.io.IOException;

import static org.junit.jupiter.api.Assertions.*;

class CredentialConfigurationTest {
    private MockEnvironment configuration() throws IOException {
        MockEnvironment environment = new MockEnvironment();
        environment.getPropertySources().addLast(new PropertiesPropertySource(
                "application", PropertiesLoaderUtils.loadProperties(
                        new ClassPathResource("application.properties"))));
        return environment;
    }

    @Test
    void missingDatabasePasswordDoesNotFallBackToAStoredCredential() throws IOException {
        MockEnvironment environment = configuration();
        assertThrows(IllegalArgumentException.class,
                () -> environment.getProperty("spring.datasource.password"));
    }

    @Test
    void runtimeDatabaseCredentialsAndUrlOverrideLocalDefaults() throws IOException {
        MockEnvironment environment = configuration()
                .withProperty("DB_PASSWORD", "test-only-password")
                .withProperty("DB_USERNAME", "test-user")
                .withProperty("DB_URL", "jdbc:mysql://127.0.0.1:3307/testdb");
        assertEquals("test-only-password", environment.getProperty("spring.datasource.password"));
        assertEquals("test-user", environment.getProperty("spring.datasource.username"));
        assertEquals("jdbc:mysql://127.0.0.1:3307/testdb", environment.getProperty("spring.datasource.url"));
    }

    @Test
    void localDatabaseDefaultsRemainAvailable() throws IOException {
        MockEnvironment environment = configuration();
        assertEquals("astranova", environment.getProperty("spring.datasource.username"));
        assertTrue(environment.getProperty("spring.datasource.url")
                .startsWith("jdbc:mysql://127.0.0.1:3306/launchsys?"));
    }
}
