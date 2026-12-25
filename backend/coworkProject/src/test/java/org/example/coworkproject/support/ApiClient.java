package org.example.coworkproject.support;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.jayway.jsonpath.JsonPath;
import org.example.coworkproject.entity.Role;
import org.example.coworkproject.repository.UserRepository;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.request;

/** Talks to the API the way the front does. Paths are relative to /v1/api. */
public class ApiClient {

    public static final String PASSWORD = "Secreta1!";

    private final MockMvc mvc;
    private final ObjectMapper json;

    public ApiClient(MockMvc mvc, ObjectMapper json) {
        this.mvc = mvc;
        this.json = json;
    }

    public record Account(long id, String email, String token) {
    }

    public Account register(String email) throws Exception {
        String body = send(HttpMethod.POST, "/auth/register", null,
                Map.of("email", email, "password", PASSWORD, "fullName", "Vera Paz"))
                .andReturn().getResponse().getContentAsString();
        return new Account(((Number) JsonPath.read(body, "$.id")).longValue(), email, JsonPath.read(body, "$.token"));
    }

    /** Accounts are always born as USER. Promoting one goes through the database, as in create-admin.sh. */
    public Account registerAdmin(String email, UserRepository users) throws Exception {
        Account account = register(email);
        var user = users.findById(account.id()).orElseThrow();
        user.setRole(Role.ADMIN);
        users.saveAndFlush(user);
        return account;
    }

    public ResultActions send(HttpMethod method, String path, Account as, Object body) throws Exception {
        var request = request(method, "/v1/api" + path);
        if (as != null) {
            request.header("Authorization", "Bearer " + as.token());
        }
        if (body != null) {
            request.contentType(MediaType.APPLICATION_JSON)
                    .content(body instanceof String raw ? raw : json.writeValueAsString(body));
        }
        return mvc.perform(request);
    }

    public ResultActions get(String path, Account as) throws Exception {
        return send(HttpMethod.GET, path, as, null);
    }

    public ResultActions delete(String path, Account as) throws Exception {
        return send(HttpMethod.DELETE, path, as, null);
    }
}
