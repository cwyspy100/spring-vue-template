package org.javaboy.vhr.framework.service.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.javaboy.vhr.framework.entity.Hr;
import org.javaboy.vhr.framework.entity.Menu;
import org.javaboy.vhr.framework.entity.RespBean;
import org.javaboy.vhr.framework.entity.vo.MenuVO;
import org.javaboy.vhr.framework.entity.vo.MenuWithRole;
import org.javaboy.vhr.framework.mapper.MenuMapper;
import org.javaboy.vhr.framework.service.ILoginService;
import org.javaboy.vhr.framework.service.IMenuService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * <p>
 * 服务实现类
 * </p>
 *
 * @author javaboy
 * @since 2024-01-03
 */
@Service
public class LoginServiceImpl extends ServiceImpl<MenuMapper, Menu> implements ILoginService {



    @Override
    public RespBean login(String user, String psw) {
        if(user.equals("admin") && psw.equals("123")) {
            return RespBean.ok("success");
        }
        return RespBean.error("fail");
    }
}
