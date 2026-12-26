package org.example.coworkproject.repository;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.example.coworkproject.dto.request.WorkspaceSearch;
import org.example.coworkproject.entity.WorkspaceEntity;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;

/** The filters that the database can answer. Free seats are counted afterwards. */
public final class WorkspaceFilters {

    private static final char ESCAPE = '\\';

    private WorkspaceFilters() {
    }

    public static Specification<WorkspaceEntity> of(WorkspaceSearch search) {
        return (workspace, query, cb) -> {
            List<Predicate> all = new ArrayList<>();
            all.add(cb.isFalse(workspace.get("hidden")));
            all.add(cb.greaterThanOrEqualTo(workspace.get("capacity"), search.people()));
            if (StringUtils.hasText(search.city())) {
                all.add(cb.equal(plain(cb, workspace.get("city")), plain(cb, cb.literal(search.city().strip()))));
            }
            if (StringUtils.hasText(search.q())) {
                Expression<String> pattern = plain(cb, cb.literal("%" + escape(search.q().strip()) + "%"));
                all.add(cb.or(Stream.of("name", "city", "address", "description")
                        .map(field -> cb.like(plain(cb, workspace.get(field)), pattern, ESCAPE))
                        .toArray(Predicate[]::new)));
            }
            if (search.maxPrice() != null) {
                all.add(cb.lessThanOrEqualTo(workspace.get("hourlyPrice"), search.maxPrice()));
            }
            if (search.date() != null) {
                all.add(cb.isMember(search.date().getDayOfWeek(), workspace.get("openDays")));
            }
            search.amenities().forEach(amenity -> all.add(cb.isMember(amenity, workspace.get("amenities"))));
            return cb.and(all.toArray(Predicate[]::new));
        };
    }

    /** Lower case and without accents: «cordoba» finds «Córdoba». */
    private static Expression<String> plain(CriteriaBuilder cb, Expression<String> text) {
        return cb.function("unaccent", String.class, cb.lower(text));
    }

    private static String escape(String text) {
        return text.replaceAll("([\\\\%_])", "\\\\$1");
    }
}
