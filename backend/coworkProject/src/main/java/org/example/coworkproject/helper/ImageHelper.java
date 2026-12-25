package org.example.coworkproject.helper;

import lombok.AllArgsConstructor;
import org.example.coworkproject.exception.InvalidImageException;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.ImageInputStream;
import java.io.IOException;
import java.util.Iterator;
import java.util.Set;

/** Checks what an uploaded file really is, whatever its name or declared type, before storing it. */
@Component
@AllArgsConstructor
public class ImageHelper {

    static final long MAX_BYTES = 5L * 1024 * 1024;
    static final long MAX_PIXELS = 40_000_000;
    private static final Set<String> FORMATS = Set.of("jpeg", "png");

    private final CloudinaryHelper cloudinaryHelper;

    public String save(MultipartFile image) throws IOException {
        validate(image);
        return cloudinaryHelper.upload(image).get("secure_url").toString();
    }

    private void validate(MultipartFile image) throws IOException {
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
                if (!FORMATS.contains(reader.getFormatName().toLowerCase())) {
                    throw new InvalidImageException("La imagen tiene que ser JPEG o PNG.");
                }
                reader.setInput(input);
                // Reads only the header: a small file can declare an image that would fill the memory
                if ((long) reader.getWidth(0) * reader.getHeight(0) > MAX_PIXELS) {
                    throw new InvalidImageException("La imagen es demasiado grande. Probá con una de menos de 40 megapíxeles.");
                }
            } catch (IOException e) {
                throw new InvalidImageException("No pudimos leer la imagen. Probá con otra.");
            } finally {
                reader.dispose();
            }
        }
    }
}
