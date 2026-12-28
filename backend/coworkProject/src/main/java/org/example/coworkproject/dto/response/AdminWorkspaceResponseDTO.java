package org.example.coworkproject.dto.response;

import com.fasterxml.jackson.annotation.JsonUnwrapped;

import java.util.List;

/**
 * A workspace, hidden or not, and how it is that day. Only for ADMIN.
 *
 * @param slots     every half hour of that day, empty if it does not open
 * @param upcoming  confirmed reservations that have not ended, of any day
 * @param deletable it never had a reservation
 */
public record AdminWorkspaceResponseDTO(@JsonUnwrapped WorkspaceResponseDTO workspace, List<TakenSlotResponseDTO> slots,
                                        long upcoming, boolean deletable) {
}
