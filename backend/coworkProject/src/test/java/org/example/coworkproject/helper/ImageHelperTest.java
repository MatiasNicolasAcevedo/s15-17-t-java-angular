package org.example.coworkproject.helper;

import org.example.coworkproject.exception.InvalidImageException;
import org.example.coworkproject.entity.ImageEntity;
import org.example.coworkproject.repository.ImageRepository;
import org.example.coworkproject.support.Pictures;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.mock.web.MockMultipartFile;

import java.io.IOException;
import java.nio.ByteBuffer;
import java.util.UUID;
import java.util.zip.CRC32;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoMoreInteractions;
import static org.mockito.Mockito.when;

class ImageHelperTest {

    private final ImageRepository storage = mock(ImageRepository.class);
    private final ImageHelper images = new ImageHelper(storage);

    /** The name and the type come from whoever uploads it: only the content counts. */
    @Test
    void storesARealImageWithItsRealFormat() throws IOException {
        when(storage.save(any())).thenAnswer(call -> call.getArgument(0));

        String url = images.save(file(Pictures.of("jpeg")));

        var stored = ArgumentCaptor.forClass(ImageEntity.class);
        verify(storage).save(stored.capture());
        assertThat(stored.getValue().getContentType()).isEqualTo("image/jpeg");
        assertThat(url).isEqualTo("/v1/api/images/" + stored.getValue().getId());
    }

    @Test
    void deletesOnlyWhatItStored() {
        UUID id = UUID.randomUUID();
        images.delete(null);
        images.delete("/spaces/casa-roble-1.svg");
        images.delete("/v1/api/images/" + id);

        verify(storage).deleteById(id);
        verifyNoMoreInteractions(storage);
    }

    @Test
    void rejectsAnythingElse() throws IOException {
        byte[] truncated = java.util.Arrays.copyOf(Pictures.of("png"), 12);

        for (byte[] content : new byte[][]{{}, "<svg onload='x'/>".getBytes(), Pictures.of("gif"), truncated, hugeDeclaredSize(),
                new byte[(int) ImageHelper.MAX_BYTES + 1]}) {
            assertThatThrownBy(() -> images.save(file(content))).isInstanceOf(InvalidImageException.class);
        }
        verify(storage, never()).save(any());
    }

    private static MockMultipartFile file(byte[] content) {
        return new MockMultipartFile("image", "../../foto.png", "image/png", content);
    }

    /** A tiny PNG whose header declares 50000 x 50000 pixels. */
    private static byte[] hugeDeclaredSize() throws IOException {
        ByteBuffer png = ByteBuffer.wrap(Pictures.of("png")).putInt(16, 50_000).putInt(20, 50_000);
        var crc = new CRC32();
        crc.update(png.array(), 12, 17);
        return png.putInt(29, (int) crc.getValue()).array();
    }
}
