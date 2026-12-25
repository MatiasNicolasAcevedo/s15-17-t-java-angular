package org.example.coworkproject.support;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;

/** Time stands still in the tests. By default it is Monday 2030-01-07, 09:10. */
public class TestClock extends Clock {

    private static final ZoneId ZONE = ZoneId.of("America/Argentina/Cordoba");
    private static final LocalDateTime START = LocalDateTime.parse("2030-01-07T09:10");

    private volatile Instant now;

    public TestClock() {
        reset();
    }

    public void reset() {
        set(START);
    }

    public void set(LocalDateTime localTime) {
        now = localTime.atZone(ZONE).toInstant();
    }

    @Override
    public Instant instant() {
        return now;
    }

    @Override
    public ZoneId getZone() {
        return ZONE;
    }

    @Override
    public Clock withZone(ZoneId zone) {
        return Clock.fixed(now, zone);
    }
}
