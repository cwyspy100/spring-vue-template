package org.javaboy.vhr.controller;


import lombok.extern.slf4j.Slf4j;
import org.javaboy.vhr.framework.entity.RespBean;
import org.javaboy.vhr.framework.service.ILoginService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Slf4j
public class LoginController {

    @Autowired
    private ILoginService loginService;

    @PostMapping("/login")
    public RespBean login(String username, String psw) {
        log.info("username {}, psw {}", username, psw);
        return loginService.login(username, psw);
    }
}
