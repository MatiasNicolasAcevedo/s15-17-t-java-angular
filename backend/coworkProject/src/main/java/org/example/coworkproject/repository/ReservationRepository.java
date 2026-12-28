package org.example.coworkproject.repository;

import jakarta.persistence.LockModeType;
import org.example.coworkproject.entity.ReservationEntity;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface ReservationRepository extends JpaRepository<ReservationEntity, Long> {

    /** The ones that take seats at some point between those times. */
    @Query("""
            select r from ReservationEntity r
            where r.workspace in :workspaces and r.status = CONFIRMED and r.startTime < :end and r.endTime > :start""")
    List<ReservationEntity> findTakingSeats(Collection<WorkspaceEntity> workspaces, LocalDateTime start, LocalDateTime end);

    @Query("select r from ReservationEntity r join fetch r.workspace where r.user.id = :userId order by r.startTime desc, r.id desc")
    List<ReservationEntity> findByUser(long userId);

    @Query("""
            select r from ReservationEntity r join fetch r.workspace join fetch r.user
            where r.startTime >= :from and r.startTime < :to order by r.startTime, r.id""")
    List<ReservationEntity> findStartingBetween(LocalDateTime from, LocalDateTime to);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select r from ReservationEntity r where r.id = :id")
    Optional<ReservationEntity> findAndLock(long id);

    @Query("""
            select r from ReservationEntity r join fetch r.user
            where r.workspace.id = :workspaceId and r.review.rating is not null
            order by r.review.createdAt desc, r.id desc""")
    List<ReservationEntity> findReviewed(long workspaceId, Limit limit);

    /** Pairs of workspace and how many of its confirmed reservations have not ended. */
    @Query("""
            select new org.example.coworkproject.repository.ReservationRepository$Upcoming(r.workspace.id, count(r))
            from ReservationEntity r where r.status = CONFIRMED and r.endTime > :now group by r.workspace.id""")
    List<Upcoming> countUpcoming(LocalDateTime now);

    record Upcoming(Long workspaceId, long reservations) {
    }

    @Query("select distinct r.workspace.id from ReservationEntity r")
    Set<Long> findWorkspacesWithReservations();

    boolean existsByWorkspace(WorkspaceEntity workspace);

    boolean existsByCode(String code);
}
