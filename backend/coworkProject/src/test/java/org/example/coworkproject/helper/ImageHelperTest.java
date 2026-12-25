package org.example.coworkproject.helper;

import org.example.coworkproject.exception.InvalidImageException;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockMultipartFile;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.Map;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;

class ImageHelperTest {

    private final CloudinaryHelper storage = mock(CloudinaryHelper.class);
    private final ImageHelper images = new ImageHelper(storage);

    @Test
    void storesARealImage() throws IOException {
        doReturn(Map.of("secure_url", "https://img.example/1.png")).when(storage).upload(any());

        assertThat(images.save(file(image("png")))).isEqualTo("https://img.example/1.png");
    }

    @Test
    void rejectsAnythingElse() throws IOException {
        byte[] truncated = java.util.Arrays.copyOf(image("png"), 12);

        for (byte[] content : new byte[][]{{}, "<svg onload='x'/>".getBytes(), image("gif"), truncated, hugeDeclaredSize(),
                new byte[(int) ImageHelper.MAX_BYTES + 1]}) {
            assertThatThrownBy(() -> images.save(file(content))).isInstanceOf(InvalidImageException.class);
        }
        verify(storage, never()).upload(any());
    }

    private static MockMultipartFile file(byte[] content) {
        return new MockMultipartFile("image", "../../foto.png", "image/png", content);
    }

    /** A tiny PNG whose header declares 50000 x 50000 pixels. */
    private static byte[] hugeDeclaredSize() throws IOException {
        ByteBuffer png = ByteBuffer.wrap(image("png")).putInt(16, 50_000).putInt(20, 50_000);
        var crc = new CRC32();
        crc.update(png.array(), 12, 17);
        return png.putInt(29, (int) crc.getValue()).array();
    }

    private static byte[] image(String format) throws IOException {
        var out = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(4, 4, BufferedImage.TYPE_INT_RGB), format, out);
        return out.toByteArray();
    }
}
