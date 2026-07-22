package com.ehelfund.api.repository;

import com.ehelfund.api.enums.MemberStatus;
import com.ehelfund.api.model.Member;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface MemberRepository extends JpaRepository<Member, Long> {

    List<Member> findByStatus(MemberStatus status);

    List<Member> findByFullNameContainingIgnoreCase(String fullName);

}