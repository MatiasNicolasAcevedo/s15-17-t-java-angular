package org.example.coworkproject.repository;

import jakarta.persistence.LockModeType;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface WorkspaceRepository extends JpaRepository<WorkspaceEntity, Long>, JpaSpecificationExecutor<WorkspaceEntity> {

    /** Makes whoever books the same workspace wait until this transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from WorkspaceEntity w where w.id = :id")
    Optional<WorkspaceEntity> findAndLock(long id);

    @Query("select distinct w.city from WorkspaceEntity w where not w.hidden order by w.city")
    List<String> findCities();
}
