package org.example.coworkproject.helper;

import lombok.AllArgsConstructor;
import org.example.coworkproject.entity.ImageEntity;
import org.example.coworkproject.exception.InvalidImageException;
import org.example.coworkproject.repository.ImageRepository;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Set;
import java.util.UUID;

/** Checks what an uploaded file really is, whatever its name or declared type, before storing it. */
@Component
@AllArgsConstructor
public class ImageHelper {

    public static final String PATH = "/v1/api/images";
    static final long MAX_BYTES = 5L * 1024 * 1024;
    static final long MAX_PIXELS = 40_000_000;
    private static final Set<String> FORMATS = Set.of("jpeg", "png");

    private final ImageRepository images;

    /** Where to ask for it, without the host: that depends on where the API is published. */
    public String save(MultipartFile image) throws IOException {
        String contentType = "image/" + validate(image);
        return PATH + "/" + images.save(new ImageEntity(UUID.randomUUID(), contentType, image.getBytes())).getId();
    }

    /** Does nothing with the ones that this app did not store, such as the drawings of the demo. */
    public void delete(String url) {
        if (url != null && url.startsWith(PATH + "/")) {
            images.deleteById(UUID.fromString(url.substring(PATH.length() + 1)));
        }
    }

    /** Returns the real format. */
    private String validate(MultipartFile image) throws IOException {
        if (image == null || image.isEmpty()) {
            throw new InvalidImageException("La imagen está vacía.");
        }
        if (image.getSize() > MAX_BYTES) {
            throw new InvalidImageException("La imagen no puede pesar más de 5 MB.");
        }
        try (ImageInputStream input = ImageIO.createImageInputStream(image.getInputStream())) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw new InvalidImageException("La imagen tiene que ser JPEG o PNG.");
            }
            ImageReader reader = readers.next();
            try {
                String format = reader.getFormatName().toLowerCase();
                if (!FORMATS.contains(format)) {
                    throw new InvalidImageException("La imagen tiene que ser JPEG o PNG.");
                }
                reader.setInput(input);
                // Reads only the header: a small file can declare an image that would fill the memory
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new InvalidImageException("La imagen es demasiado grande. Probá con una de menos de 40 megapíxeles.");
                }
                return format;
            } catch (IOException e) {
                throw new InvalidImageException("No pudimos leer la imagen. Probá con otra.");
            } finally {
                reader.dispose();
            }
        }
    }
}
