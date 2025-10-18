package org.javaboy.vhr.framework.service;

import com.baomidou.mybatisplus.extension.service.IService;
import org.javaboy.vhr.framework.entity.Menu;
import org.javaboy.vhr.framework.entity.RespBean;
import org.javaboy.vhr.framework.entity.vo.MenuWithRole;

import java.util.List;


public interface ILoginService extends IService<Menu> {

    RespBean login(String user, String psw);
}
