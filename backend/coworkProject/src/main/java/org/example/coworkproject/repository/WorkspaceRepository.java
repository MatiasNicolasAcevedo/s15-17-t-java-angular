package org.example.coworkproject.repository;

import jakarta.persistence.LockModeType;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface WorkspaceRepository extends JpaRepository<WorkspaceEntity, Long> {

    /** Makes whoever books the same workspace wait until this transaction ends. */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select w from WorkspaceEntity w where w.id_workspace = :id")
    Optional<WorkspaceEntity> findAndLock(long id);
}
