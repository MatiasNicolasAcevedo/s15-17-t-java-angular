package org.example.coworkproject.helper;


import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;

@Component
public class CloudinaryHelper {
    private Cloudinary cloudinary;
    @Value("${CLOUDINARY_NAME}")
    private String cloudName;

    @Value("${CLOUDINARY_API_KEY}")
    private String apiKey;

    @Value("${CLOUDINARY_API_SECRET}")
    private String apiSecret;


    @PostConstruct
    public void init() {
        cloudinary = new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true
        ));
    }

    /** Uses a temporary file with its own name: the original one comes from the user. */
    public Map<?, ?> upload(MultipartFile image) throws IOException {
        Path file = Files.createTempFile("woodwork-", ".img");
        try {
            image.transferTo(file);
            return cloudinary.uploader().upload(file.toFile(), ObjectUtils.asMap("folder", "coworked-space/"));
        } finally {
            Files.deleteIfExists(file);
        }
    }

    public Map<?, ?> delete(String id) throws IOException {
        Map<?, ?> result = cloudinary.uploader().destroy(id, ObjectUtils.emptyMap());
        return result;
    }
}
