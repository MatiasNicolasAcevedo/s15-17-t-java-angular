package org.example.coworkproject.dto.request;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;

@Getter
@Setter
@ToString
public class QualitiesRequestDTO {

    private String qualityName;
    private boolean isActive;

}
